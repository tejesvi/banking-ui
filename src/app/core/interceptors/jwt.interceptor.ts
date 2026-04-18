import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TokenService } from '../auth/token.service';

/**
 * Attaches the JWT Bearer token to every outgoing HTTP request.
 * Skips only public auth endpoints (/auth/login, /auth/register).
 * Protected endpoints like /auth/profile must include the JWT token.
 */
export const jwtInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const tokenService = inject(TokenService);

  // Skip only public auth endpoints — they don't need a token
  const publicAuthEndpoints = ['/auth/login', '/auth/register'];
  const isPublicEndpoint = publicAuthEndpoints.some(endpoint => req.url.includes(endpoint));
  
  if (isPublicEndpoint) {
    return next(req);
  }

  const token = tokenService.getToken();

  if (token) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(authReq);
  }

  return next(req);
};
