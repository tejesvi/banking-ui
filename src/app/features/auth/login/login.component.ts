import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-shell">
      <!-- Left panel: branding -->
      <div class="brand-panel">
        <div class="brand-content">
          <div class="brand-logo">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="12" fill="white" fill-opacity="0.15"/>
              <path d="M8 28V16l12-8 12 8v12H8z" stroke="white" stroke-width="1.5" fill="none"/>
              <rect x="15" y="20" width="4" height="8" fill="white" fill-opacity="0.9"/>
              <rect x="21" y="20" width="4" height="8" fill="white" fill-opacity="0.9"/>
              <path d="M14 16h12" stroke="white" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
          </div>
          <h1 class="brand-name">NexaBank</h1>
          <p class="brand-tagline">Secure. Smart. Simple.</p>

          <div class="brand-features">
            <div class="feature-item">
              <span class="feature-dot"></span>
              <span>Real-time account monitoring</span>
            </div>
            <div class="feature-item">
              <span class="feature-dot"></span>
              <span>Instant fund transfers</span>
            </div>
            <div class="feature-item">
              <span class="feature-dot"></span>
              <span>Transaction history & analytics</span>
            </div>
          </div>
        </div>
        <div class="brand-footer">
          <span>Protected by 256-bit encryption</span>
        </div>
      </div>

      <!-- Right panel: form -->
      <div class="form-panel">
        <div class="form-container">
          <div class="form-header">
            @if (sessionExpired()) {
              <div class="session-banner">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 3a.75.75 0 110 1.5A.75.75 0 018 4zm0 3a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-3A.75.75 0 018 7z"/>
                </svg>
                Your session has expired. Please sign in again.
              </div>
            }
            <h2>Welcome back</h2>
            <p>Sign in to your account</p>
          </div>

          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="auth-form">
            <div class="field-group">
              <label for="username">Username</label>
              <div class="input-wrapper" [class.error]="isFieldInvalid('username')">
                <svg class="input-icon" width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <circle cx="9" cy="6" r="3.5" stroke="currentColor" stroke-width="1.5"/>
                  <path d="M2 15c0-3.314 3.134-6 7-6s7 2.686 7 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                <input
                  id="username"
                  type="text"
                  formControlName="username"
                  placeholder="Enter your username"
                  autocomplete="username"
                />
              </div>
              @if (isFieldInvalid('username')) {
                <span class="field-error">Username is required</span>
              }
            </div>

            <div class="field-group">
              <label for="password">Password</label>
              <div class="input-wrapper" [class.error]="isFieldInvalid('password')">
                <svg class="input-icon" width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <rect x="3" y="8" width="12" height="8" rx="2" stroke="currentColor" stroke-width="1.5"/>
                  <path d="M6 8V5.5a3 3 0 016 0V8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                <input
                  id="password"
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password"
                  placeholder="Enter your password"
                  autocomplete="current-password"
                />
                <button type="button" class="toggle-pw" (click)="showPassword.set(!showPassword())">
                  @if (!showPassword()) {
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                      <path d="M9 4C5.5 4 2.5 6.5 1.5 9c1 2.5 4 5 7.5 5s6.5-2.5 7.5-5c-1-2.5-4-5-7.5-5z" stroke="currentColor" stroke-width="1.5"/>
                      <circle cx="9" cy="9" r="2.5" stroke="currentColor" stroke-width="1.5"/>
                    </svg>
                  } @else {
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                      <path d="M2 2l14 14M7.5 7.6A2.5 2.5 0 0011.4 11.5M5.2 5.3C3.6 6.2 2.4 7.5 1.5 9c1 2.5 4 5 7.5 5a8.4 8.4 0 004.8-1.5M9 4c3.5 0 6.5 2.5 7.5 5a9.3 9.3 0 01-2.2 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                    </svg>
                  }
                </button>
              </div>
              @if (isFieldInvalid('password')) {
                <span class="field-error">Password is required</span>
              }
            </div>

            @if (errorMessage()) {
              <div class="error-banner">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm-.75 3.75a.75.75 0 011.5 0v4a.75.75 0 01-1.5 0v-4zm.75 7a1 1 0 110-2 1 1 0 010 2z"/>
                </svg>
                {{ errorMessage() }}
              </div>
            }

            <button type="submit" class="submit-btn" [disabled]="loading()">
              @if (loading()) {
                <span class="spinner"></span>
                <span>Signing in...</span>
              } @else {
                <span>Sign In</span>
              }
            </button>
          </form>

          <div class="form-footer">
            <span>Don't have an account?</span>
            <a routerLink="/register">Create account</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');

    :host { display: block; height: 100vh; }

    .auth-shell {
      display: flex;
      height: 100vh;
      font-family: 'DM Sans', sans-serif;
    }

    /* ── Brand Panel ── */
    .brand-panel {
      width: 420px;
      flex-shrink: 0;
      background: linear-gradient(160deg, #0f1e3d 0%, #1a3a6e 50%, #0d2b5a 100%);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 48px 40px;
      position: relative;
      overflow: hidden;
    }
    .brand-panel::before {
      content: '';
      position: absolute;
      top: -100px; right: -100px;
      width: 400px; height: 400px;
      border-radius: 50%;
      background: rgba(255,255,255,0.04);
    }
    .brand-panel::after {
      content: '';
      position: absolute;
      bottom: -80px; left: -60px;
      width: 300px; height: 300px;
      border-radius: 50%;
      background: rgba(255,255,255,0.03);
    }
    .brand-content { position: relative; z-index: 1; }
    .brand-logo { margin-bottom: 20px; }
    .brand-name {
      font-family: 'Instrument Serif', serif;
      font-size: 36px;
      font-weight: 400;
      color: white;
      letter-spacing: -0.5px;
      margin: 0 0 8px;
    }
    .brand-tagline {
      color: rgba(255,255,255,0.55);
      font-size: 14px;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      margin: 0 0 56px;
    }
    .brand-features { display: flex; flex-direction: column; gap: 18px; }
    .feature-item {
      display: flex;
      align-items: center;
      gap: 12px;
      color: rgba(255,255,255,0.75);
      font-size: 14px;
    }
    .feature-dot {
      width: 6px; height: 6px;
      border-radius: 50%;
      background: #4a90e2;
      flex-shrink: 0;
    }
    .brand-footer {
      position: relative; z-index: 1;
      color: rgba(255,255,255,0.3);
      font-size: 12px;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* ── Form Panel ── */
    .form-panel {
      flex: 1;
      background: #f8f7f4;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px;
    }
    .form-container { width: 100%; max-width: 400px; }

    .form-header { margin-bottom: 36px; }
    .form-header h2 {
      font-family: 'Instrument Serif', serif;
      font-size: 32px;
      font-weight: 400;
      color: #0f1e3d;
      margin: 0 0 6px;
    }
    .form-header p { color: #6b7280; font-size: 15px; margin: 0; }

    .session-banner {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #fff8e1;
      border: 1px solid #f59e0b;
      border-radius: 8px;
      padding: 10px 14px;
      color: #92400e;
      font-size: 13px;
      margin-bottom: 20px;
    }

    /* ── Form Fields ── */
    .auth-form { display: flex; flex-direction: column; gap: 20px; }
    .field-group { display: flex; flex-direction: column; gap: 6px; }
    label { font-size: 13px; font-weight: 500; color: #374151; }

    .input-wrapper {
      display: flex;
      align-items: center;
      background: white;
      border: 1.5px solid #e5e7eb;
      border-radius: 10px;
      padding: 0 14px;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    .input-wrapper:focus-within {
      border-color: #1a3a6e;
      box-shadow: 0 0 0 3px rgba(26,58,110,0.08);
    }
    .input-wrapper.error { border-color: #ef4444; }
    .input-icon { color: #9ca3af; flex-shrink: 0; }

    input {
      flex: 1;
      border: none;
      outline: none;
      background: transparent;
      font-family: 'DM Sans', sans-serif;
      font-size: 15px;
      color: #111827;
      padding: 13px 10px;
    }
    input::placeholder { color: #9ca3af; }
    .toggle-pw {
      background: none; border: none; cursor: pointer;
      color: #9ca3af; padding: 0; display: flex; align-items: center;
      transition: color 0.15s;
    }
    .toggle-pw:hover { color: #374151; }

    .field-error { font-size: 12px; color: #ef4444; }

    .error-banner {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: 8px;
      padding: 12px 14px;
      color: #991b1b;
      font-size: 13px;
    }

    /* ── Submit Button ── */
    .submit-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 14px;
      background: #0f1e3d;
      color: white;
      border: none;
      border-radius: 10px;
      font-family: 'DM Sans', sans-serif;
      font-size: 15px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s, transform 0.1s;
      margin-top: 4px;
    }
    .submit-btn:hover:not(:disabled) { background: #1a3a6e; }
    .submit-btn:active:not(:disabled) { transform: scale(0.99); }
    .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }

    .spinner {
      width: 16px; height: 16px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    .form-footer {
      margin-top: 24px;
      text-align: center;
      font-size: 14px;
      color: #6b7280;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }
    .form-footer a {
      color: #1a3a6e;
      font-weight: 500;
      text-decoration: none;
    }
    .form-footer a:hover { text-decoration: underline; }

    @media (max-width: 768px) {
      .brand-panel { display: none; }
      .form-panel { background: white; }
    }
  `]
})
export class LoginComponent {
  loading = signal(false);
  errorMessage = signal('');
  showPassword = signal(false);
  sessionExpired = signal(false);

  loginForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });

    // Check if redirected due to session expiry
    this.route.queryParams.subscribe(params => {
      this.sessionExpired.set(params['reason'] === 'session_expired');
    });

    // Redirect if already logged in
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }
  }

  isFieldInvalid(field: string): boolean {
    const ctrl = this.loginForm.get(field);
    return !!(ctrl && ctrl.invalid && ctrl.touched);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        // After successful login, fetch user profile to populate role
        this.authService.fetchUserProfile().subscribe({
          next: () => {
            console.log('User profile fetched successfully');
            this.loading.set(false);
            this.router.navigate(['/dashboard']);
          },
          error: (err: any) => {
            // If profile fetch fails, still allow login to proceed
            // (role will be empty but user is authenticated)
            console.error('Failed to fetch user profile. Status:', err.status, 'Error:', err);
            console.error('Full error object:', err);
            this.loading.set(false);
            this.router.navigate(['/dashboard']);
          }
        });
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.errorMessage.set(err.message || 'Invalid username or password');
      }
    });
  }
}
