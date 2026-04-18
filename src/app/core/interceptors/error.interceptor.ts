import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { TokenService } from '../auth/token.service';

/**
 * Global HTTP error handler:
 * - 401 Unauthorized → token expired or missing → clear storage and redirect to /login
 * - 403 Forbidden    → wrong role (backend enforces) → redirect to /dashboard
 * - Other errors     → rethrow for component-level handling
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const tokenService = inject(TokenService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        tokenService.removeToken();
        localStorage.removeItem('banking_role');
        router.navigate(['/login'], {
          queryParams: { reason: 'session_expired' }
        });
      }

      if (error.status === 403) {
        router.navigate(['/dashboard']);
      }

      // Extract backend error message if available
      const message =
        error.error?.message ||
        error.error ||
        error.message ||
        'An unexpected error occurred';

      return throwError(() => new Error(message));
    })
  );
};
