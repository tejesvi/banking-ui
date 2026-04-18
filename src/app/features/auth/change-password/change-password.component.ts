import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

function passwordsMatch(group: AbstractControl) {
  const np = group.get('newPassword')?.value;
  const cp = group.get('confirmPassword')?.value;
  return np === cp ? null : { mismatch: true };
}

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="page">
      <header class="topbar">
        <a routerLink="/dashboard" class="back-link">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M11 4L6 9l5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          Back to Dashboard
        </a>
      </header>

      <div class="content">
        <div class="card">
          <div class="card-header">
            <div class="icon-wrap">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" stroke-width="1.5"/>
                <path d="M7 11V7a5 5 0 0110 0v4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                <circle cx="12" cy="16" r="1.5" fill="currentColor"/>
              </svg>
            </div>
            <div>
              <h1>Change Password</h1>
              <p>Update your account password</p>
            </div>
          </div>

          @if (success()) {
            <div class="success-banner">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
                <path fill-rule="evenodd" d="M9 1a8 8 0 100 16A8 8 0 009 1zm3.707 6.293a1 1 0 00-1.414-1.414L8 9.172 6.707 7.879a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"/>
              </svg>
              Password updated successfully! Redirecting...
            </div>
          }

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="form">
            <div class="field-group">
              <label>Current Password</label>
              <div class="input-wrap" [class.error]="isInvalid('oldPassword')">
                <svg class="input-icon" width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <rect x="3" y="8" width="12" height="8" rx="2" stroke="currentColor" stroke-width="1.5"/>
                  <path d="M6 8V5.5a3 3 0 016 0V8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                <input [type]="show['old'] ? 'text' : 'password'" formControlName="oldPassword" placeholder="Your current password"/>
                <button type="button" class="eye-btn" (click)="show['old'] = !show['old']">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 3C4.5 3 2 5.5 1 8c1 2.5 3.5 5 7 5s6-2.5 7-5c-1-2.5-3.5-5-7-5z" stroke="currentColor" stroke-width="1.2"/>
                    <circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.2"/>
                  </svg>
                </button>
              </div>
              @if (isInvalid('oldPassword')) { <span class="err">Current password is required</span> }
            </div>

            <div class="field-group">
              <label>New Password</label>
              <div class="input-wrap" [class.error]="isInvalid('newPassword')">
                <svg class="input-icon" width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <rect x="3" y="8" width="12" height="8" rx="2" stroke="currentColor" stroke-width="1.5"/>
                  <path d="M6 8V5.5a3 3 0 016 0V8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                <input [type]="show['new'] ? 'text' : 'password'" formControlName="newPassword" placeholder="Choose a new password"/>
                <button type="button" class="eye-btn" (click)="show['new'] = !show['new']">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 3C4.5 3 2 5.5 1 8c1 2.5 3.5 5 7 5s6-2.5 7-5c-1-2.5-3.5-5-7-5z" stroke="currentColor" stroke-width="1.2"/>
                    <circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.2"/>
                  </svg>
                </button>
              </div>
              @if (isInvalid('newPassword')) { <span class="err">Min 6 characters required</span> }
            </div>

            <div class="field-group">
              <label>Confirm New Password</label>
              <div class="input-wrap" [class.error]="isInvalid('confirmPassword') || form.hasError('mismatch')">
                <svg class="input-icon" width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <rect x="3" y="8" width="12" height="8" rx="2" stroke="currentColor" stroke-width="1.5"/>
                  <path d="M6 8V5.5a3 3 0 016 0V8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                <input [type]="show['confirm'] ? 'text' : 'password'" formControlName="confirmPassword" placeholder="Repeat new password"/>
                <button type="button" class="eye-btn" (click)="show['confirm'] = !show['confirm']">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 3C4.5 3 2 5.5 1 8c1 2.5 3.5 5 7 5s6-2.5 7-5c-1-2.5-3.5-5-7-5z" stroke="currentColor" stroke-width="1.2"/>
                    <circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.2"/>
                  </svg>
                </button>
              </div>
              @if (form.hasError('mismatch') && form.get('confirmPassword')?.touched) {
                <span class="err">Passwords do not match</span>
              }
            </div>

            @if (errorMsg()) {
              <div class="error-banner">
                <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm-.75 3.75a.75.75 0 011.5 0v4a.75.75 0 01-1.5 0v-4zm.75 7a1 1 0 110-2 1 1 0 010 2z"/>
                </svg>
                {{ errorMsg() }}
              </div>
            }

            <div class="form-actions">
              <a routerLink="/dashboard" class="cancel-btn">Cancel</a>
              <button type="submit" class="submit-btn" [disabled]="loading()">
                @if (loading()) { <span class="spinner"></span> } Update Password
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');
    :host { display: block; min-height: 100vh; background: #f3f4f6; font-family: 'DM Sans', sans-serif; }
    .topbar { background: white; border-bottom: 1px solid #e5e7eb; padding: 0 32px; height: 56px; display: flex; align-items: center; }
    .back-link { display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 500; color: #374151; text-decoration: none; }
    .back-link:hover { color: #0f1e3d; }
    .content { max-width: 480px; margin: 48px auto; padding: 0 16px; }
    .card { background: white; border-radius: 14px; border: 1px solid #e5e7eb; padding: 32px; }
    .card-header { display: flex; align-items: center; gap: 16px; margin-bottom: 28px; }
    .icon-wrap { width: 48px; height: 48px; border-radius: 12px; background: #eff6ff; color: #1a3a6e; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .card-header h1 { font-family: 'Instrument Serif', serif; font-size: 22px; font-weight: 400; color: #0f1e3d; margin: 0 0 4px; }
    .card-header p { font-size: 14px; color: #6b7280; margin: 0; }
    .success-banner { display: flex; align-items: center; gap: 10px; background: #f0fdf4; border: 1px solid #86efac; border-radius: 8px; padding: 12px 14px; color: #166534; font-size: 14px; margin-bottom: 20px; }
    .form { display: flex; flex-direction: column; gap: 18px; }
    .field-group { display: flex; flex-direction: column; gap: 6px; }
    label { font-size: 13px; font-weight: 500; color: #374151; }
    .input-wrap { display: flex; align-items: center; background: white; border: 1.5px solid #e5e7eb; border-radius: 10px; padding: 0 12px; transition: border-color 0.15s, box-shadow 0.15s; }
    .input-wrap:focus-within { border-color: #1a3a6e; box-shadow: 0 0 0 3px rgba(26,58,110,0.08); }
    .input-wrap.error { border-color: #ef4444; }
    .input-icon { color: #9ca3af; flex-shrink: 0; }
    input { flex: 1; border: none; outline: none; background: transparent; font-family: 'DM Sans', sans-serif; font-size: 14px; color: #111827; padding: 12px 10px; }
    input::placeholder { color: #9ca3af; }
    .eye-btn { background: none; border: none; cursor: pointer; color: #9ca3af; padding: 0; display: flex; align-items: center; }
    .err { font-size: 12px; color: #ef4444; }
    .error-banner { display: flex; align-items: center; gap: 8px; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 11px 13px; color: #991b1b; font-size: 13px; }
    .form-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px; }
    .cancel-btn { padding: 10px 20px; background: white; border: 1.5px solid #e5e7eb; border-radius: 8px; font-size: 14px; font-weight: 500; color: #374151; text-decoration: none; }
    .submit-btn { display: flex; align-items: center; gap: 8px; padding: 10px 24px; background: #0f1e3d; color: white; border: none; border-radius: 8px; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500; cursor: pointer; transition: background 0.2s; }
    .submit-btn:hover:not(:disabled) { background: #1a3a6e; }
    .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .spinner { width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class ChangePasswordComponent {
  form: FormGroup;
  loading = signal(false);
  errorMsg = signal('');
  success = signal(false);
  show: Record<string, boolean> = { old: false, new: false, confirm: false };

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      oldPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    }, { validators: passwordsMatch });
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.errorMsg.set('');
    const { oldPassword, newPassword } = this.form.value;
    this.authService.changePassword({ oldPassword, newPassword }).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
        setTimeout(() => this.authService.logout(), 2000);
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.errorMsg.set(err.message || 'Failed to update password');
      }
    });
  }
}
