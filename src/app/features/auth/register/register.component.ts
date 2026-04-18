import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-shell">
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
          <p class="brand-tagline">Join thousands of customers</p>
          <div class="brand-steps">
            <div class="step active"><span class="step-num">1</span><span>Create account</span></div>
            <div class="step-connector"></div>
            <div class="step"><span class="step-num">2</span><span>Add bank account</span></div>
            <div class="step-connector"></div>
            <div class="step"><span class="step-num">3</span><span>Start banking</span></div>
          </div>
        </div>
        <div class="brand-footer">Protected by 256-bit encryption</div>
      </div>

      <div class="form-panel">
        <div class="form-container">
          <div class="form-header">
            <h2>Create your account</h2>
            <p>Get started with NexaBank today</p>
          </div>

          @if (successMessage()) {
            <div class="success-banner">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"/>
              </svg>
              <div>
                <strong>Account created!</strong>
                <span> Redirecting to login...</span>
              </div>
            </div>
          }

          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="auth-form">
            <div class="field-group">
              <label for="username">Username</label>
              <div class="input-wrapper" [class.error]="isFieldInvalid('username')">
                <svg class="input-icon" width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <circle cx="9" cy="6" r="3.5" stroke="currentColor" stroke-width="1.5"/>
                  <path d="M2 15c0-3.314 3.134-6 7-6s7 2.686 7 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                <input id="username" type="text" formControlName="username"
                  placeholder="Choose a username" autocomplete="username"/>
              </div>
              @if (isFieldInvalid('username')) {
                <span class="field-error">Username is required (min 3 characters)</span>
              }
            </div>

            <div class="field-group">
              <label for="password">Password</label>
              <div class="input-wrapper" [class.error]="isFieldInvalid('password')">
                <svg class="input-icon" width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <rect x="3" y="8" width="12" height="8" rx="2" stroke="currentColor" stroke-width="1.5"/>
                  <path d="M6 8V5.5a3 3 0 016 0V8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                <input id="password" [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password" placeholder="Create a password" autocomplete="new-password"/>
                <button type="button" class="toggle-pw" (click)="showPassword.set(!showPassword())">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <path d="M9 4C5.5 4 2.5 6.5 1.5 9c1 2.5 4 5 7.5 5s6.5-2.5 7.5-5c-1-2.5-4-5-7.5-5z" stroke="currentColor" stroke-width="1.5"/>
                    <circle cx="9" cy="9" r="2.5" stroke="currentColor" stroke-width="1.5"/>
                  </svg>
                </button>
              </div>
              @if (isFieldInvalid('password')) {
                <span class="field-error">Password must be at least 6 characters</span>
              }
              <!-- Password strength bar -->
              @if (registerForm.get('password')?.value) {
                <div class="pw-strength">
                  <div class="pw-bar">
                    <div class="pw-fill" [style.width.%]="passwordStrength()" [class]="strengthClass()"></div>
                  </div>
                  <span class="pw-label">{{ strengthLabel() }}</span>
                </div>
              }
            </div>

            <div class="field-group">
              <label>Account Role</label>
              <div class="role-selector">
                <label class="role-option" [class.selected]="registerForm.get('role')?.value === 'ROLE_USER'">
                  <input type="radio" formControlName="role" value="ROLE_USER"/>
                  <div class="role-card">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.5"/>
                      <path d="M4 20c0-4.418 3.582-8 8-8s8 3.582 8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                    </svg>
                    <div>
                      <span class="role-title">Customer</span>
                      <span class="role-desc">Manage accounts & transfers</span>
                    </div>
                  </div>
                </label>
                <label class="role-option" [class.selected]="registerForm.get('role')?.value === 'ROLE_ADMIN'">
                  <input type="radio" formControlName="role" value="ROLE_ADMIN"/>
                  <div class="role-card">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6L12 2z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
                    </svg>
                    <div>
                      <span class="role-title">Administrator</span>
                      <span class="role-desc">Full system access</span>
                    </div>
                  </div>
                </label>
              </div>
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
                <span>Creating account...</span>
              } @else {
                <span>Create Account</span>
              }
            </button>
          </form>

          <div class="form-footer">
            <span>Already have an account?</span>
            <a routerLink="/login">Sign in</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');

    :host { display: block; height: 100vh; }
    .auth-shell { display: flex; height: 100vh; font-family: 'DM Sans', sans-serif; }

    .brand-panel {
      width: 420px; flex-shrink: 0;
      background: linear-gradient(160deg, #0f1e3d 0%, #1a3a6e 50%, #0d2b5a 100%);
      display: flex; flex-direction: column; justify-content: space-between;
      padding: 48px 40px; position: relative; overflow: hidden;
    }
    .brand-panel::before {
      content: ''; position: absolute; top: -100px; right: -100px;
      width: 400px; height: 400px; border-radius: 50%; background: rgba(255,255,255,0.04);
    }
    .brand-content { position: relative; z-index: 1; }
    .brand-logo { margin-bottom: 20px; }
    .brand-name { font-family: 'Instrument Serif', serif; font-size: 36px; font-weight: 400; color: white; margin: 0 0 8px; }
    .brand-tagline { color: rgba(255,255,255,0.55); font-size: 14px; letter-spacing: 0.05em; text-transform: uppercase; margin: 0 0 48px; }
    .brand-steps { display: flex; flex-direction: column; gap: 0; }
    .step { display: flex; align-items: center; gap: 12px; color: rgba(255,255,255,0.5); font-size: 14px; padding: 8px 0; }
    .step.active { color: white; }
    .step-num { width: 28px; height: 28px; border-radius: 50%; background: rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 500; flex-shrink: 0; }
    .step.active .step-num { background: #4a90e2; }
    .step-connector { width: 1px; height: 20px; background: rgba(255,255,255,0.15); margin-left: 14px; }
    .brand-footer { position: relative; z-index: 1; color: rgba(255,255,255,0.3); font-size: 12px; }

    .form-panel { flex: 1; background: #f8f7f4; display: flex; align-items: center; justify-content: center; padding: 40px; overflow-y: auto; }
    .form-container { width: 100%; max-width: 420px; }
    .form-header { margin-bottom: 28px; }
    .form-header h2 { font-family: 'Instrument Serif', serif; font-size: 30px; font-weight: 400; color: #0f1e3d; margin: 0 0 6px; }
    .form-header p { color: #6b7280; font-size: 15px; margin: 0; }

    .success-banner {
      display: flex; align-items: center; gap: 12px;
      background: #f0fdf4; border: 1px solid #86efac; border-radius: 10px;
      padding: 14px 16px; color: #166534; font-size: 14px; margin-bottom: 20px;
    }
    .success-banner svg { flex-shrink: 0; }

    .auth-form { display: flex; flex-direction: column; gap: 18px; }
    .field-group { display: flex; flex-direction: column; gap: 6px; }
    label { font-size: 13px; font-weight: 500; color: #374151; }

    .input-wrapper {
      display: flex; align-items: center; background: white;
      border: 1.5px solid #e5e7eb; border-radius: 10px; padding: 0 14px;
      transition: border-color 0.15s, box-shadow 0.15s;
    }
    .input-wrapper:focus-within { border-color: #1a3a6e; box-shadow: 0 0 0 3px rgba(26,58,110,0.08); }
    .input-wrapper.error { border-color: #ef4444; }
    .input-icon { color: #9ca3af; flex-shrink: 0; }
    input[type=text], input[type=password] {
      flex: 1; border: none; outline: none; background: transparent;
      font-family: 'DM Sans', sans-serif; font-size: 15px; color: #111827; padding: 13px 10px;
    }
    input[type=radio] { display: none; }
    input::placeholder { color: #9ca3af; }
    .toggle-pw { background: none; border: none; cursor: pointer; color: #9ca3af; padding: 0; display: flex; align-items: center; }

    .pw-strength { display: flex; align-items: center; gap: 10px; margin-top: 4px; }
    .pw-bar { flex: 1; height: 4px; background: #e5e7eb; border-radius: 4px; overflow: hidden; }
    .pw-fill { height: 100%; border-radius: 4px; transition: width 0.3s, background 0.3s; }
    .pw-fill.weak { background: #ef4444; }
    .pw-fill.fair { background: #f59e0b; }
    .pw-fill.strong { background: #10b981; }
    .pw-label { font-size: 12px; color: #6b7280; min-width: 44px; }

    .role-selector { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .role-option { cursor: pointer; }
    .role-card {
      display: flex; align-items: center; gap: 12px;
      background: white; border: 1.5px solid #e5e7eb; border-radius: 10px;
      padding: 14px; transition: border-color 0.15s, background 0.15s;
    }
    .role-option.selected .role-card { border-color: #1a3a6e; background: #f0f4ff; }
    .role-card svg { color: #6b7280; flex-shrink: 0; }
    .role-option.selected .role-card svg { color: #1a3a6e; }
    .role-title { display: block; font-size: 13px; font-weight: 500; color: #111827; }
    .role-desc { display: block; font-size: 11px; color: #9ca3af; margin-top: 2px; }

    .field-error { font-size: 12px; color: #ef4444; }
    .error-banner {
      display: flex; align-items: center; gap: 8px;
      background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px;
      padding: 12px 14px; color: #991b1b; font-size: 13px;
    }

    .submit-btn {
      display: flex; align-items: center; justify-content: center; gap: 8px;
      width: 100%; padding: 14px; background: #0f1e3d; color: white; border: none;
      border-radius: 10px; font-family: 'DM Sans', sans-serif; font-size: 15px; font-weight: 500;
      cursor: pointer; transition: background 0.2s; margin-top: 4px;
    }
    .submit-btn:hover:not(:disabled) { background: #1a3a6e; }
    .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .spinner {
      width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.3);
      border-top-color: white; border-radius: 50%; animation: spin 0.7s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
    .form-footer { margin-top: 20px; text-align: center; font-size: 14px; color: #6b7280; display: flex; align-items: center; justify-content: center; gap: 6px; }
    .form-footer a { color: #1a3a6e; font-weight: 500; text-decoration: none; }
    .form-footer a:hover { text-decoration: underline; }
    @media (max-width: 768px) { .brand-panel { display: none; } .form-panel { background: white; } }
  `]
})
export class RegisterComponent {
  loading = signal(false);
  errorMessage = signal('');
  showPassword = signal(false);
  successMessage = signal(false);

  registerForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['ROLE_USER', Validators.required]
    });
  }

  isFieldInvalid(field: string): boolean {
    const ctrl = this.registerForm.get(field);
    return !!(ctrl && ctrl.invalid && ctrl.touched);
  }

  passwordStrength(): number {
    const pw = this.registerForm.get('password')?.value || '';
    if (pw.length === 0) return 0;
    let score = 0;
    if (pw.length >= 6) score += 30;
    if (pw.length >= 10) score += 20;
    if (/[A-Z]/.test(pw)) score += 20;
    if (/[0-9]/.test(pw)) score += 15;
    if (/[^A-Za-z0-9]/.test(pw)) score += 15;
    return Math.min(score, 100);
  }

  strengthClass(): string {
    const s = this.passwordStrength();
    if (s < 40) return 'weak';
    if (s < 70) return 'fair';
    return 'strong';
  }

  strengthLabel(): string {
    const s = this.passwordStrength();
    if (s < 40) return 'Weak';
    if (s < 70) return 'Fair';
    return 'Strong';
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    const { username, password, role } = this.registerForm.value;

    this.authService.register({ username, password, role }).subscribe({
      next: () => {
        this.loading.set(false);
        this.successMessage.set(true);
        // Store role for UI use after login
        this.authService.setRoleInStorage(role);
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.errorMessage.set(err.message || 'Registration failed. Username may already exist.');
      }
    });
  }
}
