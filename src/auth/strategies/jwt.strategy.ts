import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { Usuario } from '../entities/usuario.entity';

export interface JwtPayload {
  sub: number;
  username: string;
  email: string;
  /** Debe ser 'access'. Los refresh tokens no son válidos aquí. */
  type?: string;
  iat?: number;
  exp?: number;
}

/**
 * Strategy Passport JWT (solo Access Tokens).
 * Verifica firma, expiración y tipo; confirma que el usuario sigue activo.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService,
    @InjectRepository(Usuario)
    private readonly usuarioRepository: Repository<Usuario>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_SECRET') ||
        'super-secret-key-change-in-production',
    });
  }

  async validate(payload: JwtPayload) {
    if (!payload?.sub) {
      throw new UnauthorizedException('Token inválido: payload incompleto');
    }

    // Un refresh token (u otro tipo) no puede usarse como access token
    if (payload.type && payload.type !== 'access') {
      throw new UnauthorizedException(
        'Token inválido: se requiere un access token',
      );
    }

    const usuario = await this.usuarioRepository.findOne({
      where: { idUsuario: payload.sub },
    });

    if (!usuario) {
      throw new UnauthorizedException(
        'Token inválido: el usuario ya no existe o fue eliminado',
      );
    }

    return {
      sub: usuario.idUsuario,
      username: usuario.username,
      email: usuario.email,
    };
  }
}
