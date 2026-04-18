import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

/**
 * Factory-style role guard.
 * Usage in routes:  canActivate: [authGuard, roleGuard('ROLE_ADMIN')]
 *
 * NOTE: This is a UI-layer guard only.
 * The Spring Boot backend always enforces its own role checks.
 */
export const roleGuard = (requiredRole: string): CanActivateFn => {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const storedRole = authService.getRoleFromStorage();

    if (storedRole === requiredRole) {
      return true;
    }

    // Wrong role → send to dashboard
    return router.createUrlTree(['/dashboard']);
  };
};
