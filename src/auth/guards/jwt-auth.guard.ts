import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guard basado en Passport strategy 'jwt'.
 * Protege POST / PATCH / DELETE según la práctica (GET públicos).
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    return super.canActivate(context);
  }

  handleRequest<TUser>(err: Error | null, user: TUser, info: Error | null): TUser {
    if (err || !user) {
      const message =
        info?.message === 'No auth token'
          ? 'Token no proporcionado. Incluya el header Authorization: Bearer <token>'
          : info?.message === 'jwt expired'
            ? 'Token expirado'
            : info?.message || 'Token inválido o expirado';

      throw err || new UnauthorizedException(message);
    }
    return user;
  }
}
