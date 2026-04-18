import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TokenService } from './token.service';
import { LoginRequest, RegisterRequest, PasswordChangeRequest } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly base = `${environment.apiUrl}/auth`;

  // Reactive authentication state using Angular Signals
  private _isLoggedIn = signal<boolean>(false);
  readonly isLoggedIn = this._isLoggedIn.asReadonly();
  readonly username = computed(() => this._isLoggedIn() ? this.tokenService.getUsername() : null);

  constructor(
    private http: HttpClient,
    private tokenService: TokenService,
    private router: Router
  ) {
    // Restore session on app init (page refresh)
    const isLoggedIn = this.tokenService.isTokenPresent() && !this.tokenService.isTokenExpired();
    this._isLoggedIn.set(isLoggedIn);

    // If logged in, restore role from backend (in case localStorage was cleared)
    if (isLoggedIn && !this.getRoleFromStorage()) {
      this.fetchUserProfile().subscribe({
        next: () => console.log('User role restored from backend'),
        error: (err) => console.warn('Failed to restore user role:', err)
      });
    }
  }

  /**
   * POST /auth/login  → returns raw JWT string
   * Backend returns plain string, not JSON object
   */
  login(credentials: LoginRequest): Observable<string> {
    return this.http.post(`${this.base}/login`, credentials, { responseType: 'text' }).pipe(
      tap(token => {
        console.log('Received JWT:', token);
        this.tokenService.setToken(token);
        this._isLoggedIn.set(true);
      })
    );
  }

  /**
   * POST /auth/register  → returns "User registered" string
   * Role must be passed as 'ROLE_USER' or 'ROLE_ADMIN' to match backend Roles constants
   */
  register(data: RegisterRequest): Observable<string> {
    return this.http.post(`${this.base}/register`, data, { responseType: 'text' });
  }

  /**
   * POST /auth/change-password  → requires valid JWT (AuthGuard)
   */
  changePassword(request: PasswordChangeRequest): Observable<string> {
    return this.http.post(`${this.base}/change-password`, request, { responseType: 'text' });
  }

  /**
   * GET /auth/profile  → fetch current user's profile including role
   * Called after successful login to populate role in localStorage
   */
  fetchUserProfile(): Observable<any> {
    return this.http.get<any>(`${this.base}/profile`).pipe(
      tap(profile => {
        console.log('Profile response received:', profile);
        
        // Handle various response structures
        let role = null;
        if (profile && profile.role) {
          role = profile.role;
        } else if (profile && profile.roles && Array.isArray(profile.roles) && profile.roles.length > 0) {
          // If role is returned as array, get the first one
          role = profile.roles[0];
        } else if (typeof profile === 'string') {
          // If response is just a string role name
          role = profile;
        }
        
        if (role) {
          console.log('Role extracted and stored:', role);
          this.setRoleInStorage(role);
        } else {
          console.warn('No role found in profile response:', profile);
        }
      })
    );
  }

  logout(): void {
    this.tokenService.removeToken();
    this.clearRoleFromStorage();
    this._isLoggedIn.set(false);
    this.router.navigate(['/login']);
  }

  /**
   * NOTE: The backend JWT only embeds `sub` (username) and expiry.
   * Role is NOT in the token payload — it comes from Spring Security's UserDetails.
   * For frontend role-based UI, store the role on login by calling a profile endpoint,
   * or ask the user to select their role. For Phase 1 we derive it from the register form.
   * The role guard only hides UI — the backend enforces all access control.
   */
  getRoleFromStorage(): string | null {
    return localStorage.getItem('banking_role');
  }

  setRoleInStorage(role: string): void {
    localStorage.setItem('banking_role', role);
  }

  clearRoleFromStorage(): void {
    localStorage.removeItem('banking_role');
  }

  isAdmin(): boolean {
    console.log('Checking admin role:', this.getRoleFromStorage());
    return this.getRoleFromStorage() === 'ROLE_ADMIN';
  }

  isUser(): boolean {
    return this.getRoleFromStorage() === 'ROLE_USER';
  }
}
