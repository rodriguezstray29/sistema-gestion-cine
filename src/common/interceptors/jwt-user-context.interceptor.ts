import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, from, lastValueFrom } from 'rxjs';
import { requestContext } from '../context/request-context';

/**
 * Propaga el usuario del JWT al RequestContext (AsyncLocalStorage)
 * para que services, helpers de BD y la auditoría puedan leerlo.
 *
 * Debe registrarse como interceptor global (APP_INTERCEPTOR).
 * El JwtAuthGuard ya adjunta `request.user` en rutas protegidas;
 * en rutas públicas el store queda vacío.
 */
@Injectable()
export class JwtUserContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<{
      user?: { sub?: number | string; username?: string; email?: string };
    }>();

    const user = request.user;
    const store = {
      userId: user?.sub != null ? String(user.sub) : undefined,
      username: user?.username,
      email: user?.email,
    };

    // Envolver todo el pipeline del request en el ALS
    return from(
      requestContext.run(store, async () => lastValueFrom(next.handle())),
    );
  }
}
