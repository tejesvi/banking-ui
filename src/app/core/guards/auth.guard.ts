import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TokenService } from '../auth/token.service';

/**
 * Protects routes that require a valid JWT.
 * If the token is missing or expired, redirects to /login.
 */
export const authGuard: CanActivateFn = () => {
  const tokenService = inject(TokenService);
  const router = inject(Router);

  if (tokenService.isTokenPresent() && !tokenService.isTokenExpired()) {
    return true;
  }

  return router.createUrlTree(['/login']);
};
