import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHmac, randomUUID } from 'crypto';
import { Usuario } from './entities/usuario.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: string;
}

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);
  private readonly accessSecret: string;
  private readonly accessExpiresIn: string;
  private readonly refreshSecret: string;
  private readonly refreshExpiresIn: string;
  private readonly tokenPepper: string;

  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly dataSource: DataSource,
  ) {
    this.accessSecret =
      this.configService.get<string>('JWT_SECRET') ||
      'super-secret-key-change-in-production';
    this.accessExpiresIn =
      this.configService.get<string>('JWT_EXPIRES_IN') || '15m';
    this.refreshSecret =
      this.configService.get<string>('JWT_REFRESH_SECRET') ||
      'super-refresh-secret-change-in-production';
    this.refreshExpiresIn =
      this.configService.get<string>('JWT_REFRESH_EXPIRES_IN') || '7d';
    this.tokenPepper =
      this.configService.get<string>('JWT_REFRESH_PEPPER') ||
      this.refreshSecret;
  }

  onModuleInit() {
    const nodeEnv = this.configService.get<string>('NODE_ENV');
    if (this.accessSecret === this.refreshSecret) {
      this.logger.warn(
        'JWT_SECRET y JWT_REFRESH_SECRET son iguales. Usa secretos distintos.',
      );
    }
    if (
      nodeEnv === 'production' &&
      (this.accessSecret.includes('change-in-production') ||
        this.refreshSecret.includes('change-in-production'))
    ) {
      this.logger.error(
        'Secretos JWT por defecto en producción. Cambia JWT_SECRET y JWT_REFRESH_SECRET.',
      );
    }
  }

  async register(
    registerDto: RegisterDto,
  ): Promise<{ message: string; idUsuario: number }> {
    const existing = await this.usuarioRepository.findOne({
      where: [
        { username: registerDto.username },
        { email: registerDto.email },
      ],
    });
    if (existing) {
      throw new ConflictException(
        'El username o el email ya están registrados',
      );
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 12);
    const usuario = this.usuarioRepository.create({
      username: registerDto.username,
      email: registerDto.email,
      password: hashedPassword,
    });
    const saved = await this.usuarioRepository.save(usuario);

    return {
      message: 'Usuario registrado correctamente',
      idUsuario: saved.idUsuario,
    };
  }

  async login(loginDto: LoginDto): Promise<AuthTokens> {
    const usuario = await this.usuarioRepository.findOne({
      where: [
        { username: loginDto.username },
        { email: loginDto.username },
      ],
    });

    // Mensaje genérico: no filtrar si el usuario existe
    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      usuario.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Nueva familia de tokens por sesión de login
    return this.issueTokens(usuario, randomUUID());
  }

  /**
   * Renueva access + refresh con rotación.
   * Si se presenta un refresh ya revocado de una familia, se asume robo
   * y se revoca toda la familia (anti-replay / reuse detection).
   */
  async refresh(rawRefreshToken: string): Promise<AuthTokens> {
    const payload = await this.verifyRefreshJwt(rawRefreshToken);
    const tokenHash = this.hashToken(rawRefreshToken);

    const stored = await this.refreshTokenRepository.findOne({
      where: { tokenHash, idUsuario: payload.sub },
    });

    if (!stored) {
      throw new UnauthorizedException(
        'Refresh token inválido, revocado o ya utilizado',
      );
    }

    // Reutilización de un token ya rotado/revocado → posible replay
    if (stored.revokedAt) {
      await this.revokeFamily(stored.familyId, 'reuse_detected');
      this.logger.warn(
        `Posible replay de refresh token. Familia ${stored.familyId} revocada (usuario ${stored.idUsuario})`,
      );
      throw new UnauthorizedException(
        'Refresh token inválido, revocado o ya utilizado',
      );
    }

    if (stored.expiresAt.getTime() < Date.now()) {
      stored.revokedAt = new Date();
      stored.revokedReason = 'expired';
      await this.refreshTokenRepository.save(stored);
      throw new UnauthorizedException('Refresh token expirado');
    }

    const usuario = await this.usuarioRepository.findOne({
      where: { idUsuario: payload.sub },
    });
    if (!usuario) {
      await this.revokeFamily(stored.familyId, 'logout');
      throw new UnauthorizedException(
        'El usuario asociado al token ya no existe',
      );
    }

    // Rotación atómica: revocar el actual y emitir uno nuevo de la misma familia
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(RefreshToken);
      stored.revokedAt = new Date();
      stored.revokedReason = 'rotation';
      await repo.save(stored);

      return this.issueTokens(usuario, stored.familyId, manager.getRepository(RefreshToken));
    });
  }

  /**
   * Cierra la sesión: revoca el refresh y toda su familia
   * (todos los tokens rotados de esa sesión dejan de servir).
   */
  async logout(rawRefreshToken: string): Promise<{ message: string }> {
    const tokenHash = this.hashToken(rawRefreshToken);
    const stored = await this.refreshTokenRepository.findOne({
      where: { tokenHash },
    });

    if (stored) {
      await this.revokeFamily(stored.familyId, 'logout');
    }

    // Idempotente: no revelar si el token existía
    return { message: 'Sesión cerrada correctamente' };
  }

  private async verifyRefreshJwt(token: string): Promise<{
    sub: number;
    type?: string;
    jti?: string;
  }> {
    let payload: { sub: number; type?: string; jti?: string };
    try {
      payload = await this.jwtService.verifyAsync(token, {
        secret: this.refreshSecret,
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido o expirado');
    }

    if (payload.type !== 'refresh' || !payload.sub) {
      throw new UnauthorizedException('Refresh token inválido');
    }
    return payload;
  }

  private async revokeFamily(
    familyId: string,
    reason: string,
  ): Promise<void> {
    await this.refreshTokenRepository
      .createQueryBuilder()
      .update(RefreshToken)
      .set({
        revokedAt: new Date(),
        revokedReason: reason,
      })
      .where('familyId = :familyId', { familyId })
      .andWhere('revokedAt IS NULL')
      .execute();
  }

  private async issueTokens(
    usuario: Usuario,
    familyId: string,
    repo?: Repository<RefreshToken>,
  ): Promise<AuthTokens> {
    const tokenRepo = repo ?? this.refreshTokenRepository;

    const accessPayload = {
      sub: usuario.idUsuario,
      username: usuario.username,
      email: usuario.email,
      type: 'access' as const,
    };

    const jti = randomUUID();
    const refreshPayload = {
      sub: usuario.idUsuario,
      username: usuario.username,
      type: 'refresh' as const,
      jti,
      fid: familyId,
    };

    const access_token = await this.jwtService.signAsync(accessPayload, {
      secret: this.accessSecret,
      expiresIn: this.accessExpiresIn as any,
    });

    const refresh_token = await this.jwtService.signAsync(refreshPayload, {
      secret: this.refreshSecret,
      expiresIn: this.refreshExpiresIn as any,
    });

    const expiresAt = this.computeExpiryDate(this.refreshExpiresIn);
    const tokenHash = this.hashToken(refresh_token);

    await tokenRepo.save(
      tokenRepo.create({
        idUsuario: usuario.idUsuario,
        familyId,
        tokenHash,
        expiresAt,
        revokedAt: null,
        revokedReason: null,
      }),
    );

    return {
      access_token,
      refresh_token,
      token_type: 'Bearer',
      expires_in: this.accessExpiresIn,
    };
  }

  /** HMAC-SHA256 con pepper (nunca se almacena el token en claro) */
  private hashToken(token: string): string {
    return createHmac('sha256', this.tokenPepper).update(token).digest('hex');
  }

  private computeExpiryDate(expiresIn: string): Date {
    const match = /^(\d+)([smhd])$/.exec(expiresIn.trim());
    const now = Date.now();
    if (!match) {
      return new Date(now + 7 * 24 * 60 * 60 * 1000);
    }
    const value = parseInt(match[1], 10);
    const unit = match[2];
    const multipliers: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };
    return new Date(now + value * multipliers[unit]);
  }
}
