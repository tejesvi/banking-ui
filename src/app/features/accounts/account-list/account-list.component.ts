import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AccountApiService } from '../../../../api/account-api.service';
import { AuthService } from '../../../core/auth/auth.service';
import { AccountResponse } from '../../../core/models/account.model';

@Component({
  selector: 'app-account-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <header class="topbar">
        <a routerLink="/dashboard" class="back-link">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M11 4L6 9l5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          Dashboard
        </a>
        <h1>All Accounts</h1>
      </header>

      <main class="content">
        @if (loading()) {
          <div class="loading-state">
            @for (i of [1,2,3,4]; track i) {
              <div class="skeleton-card">
                <div class="sk-line short"></div>
                <div class="sk-line"></div>
                <div class="sk-line short"></div>
              </div>
            }
          </div>
        } @else if (accounts().length === 0) {
          <div class="empty-state">
            <p>No accounts found.</p>
          </div>
        } @else {
          <div class="accounts-grid">
            @for (acc of accounts(); track acc.accountId) {
              <div class="account-card">
                <div class="card-top">
                  <div class="avatar">{{ acc.firstName[0] }}{{ acc.lastName[0] }}</div>
                  <div class="id-badge">#{{ acc.accountId }}</div>
                </div>
                <h3>{{ acc.firstName }} {{ acc.lastName }}</h3>
                <p class="email">{{ acc.emailId }}</p>
                <p class="mobile">{{ acc.mobileNumber }}</p>
                <div class="balance-row">
                  <span class="balance-label">Balance</span>
                  <span class="balance-amount">{{ acc.balance | currency:'USD':'symbol':'1.2-2' }}</span>
                </div>
                <div class="card-actions">
                  <a [routerLink]="['/accounts', acc.accountId]" class="btn">View Details</a>
                </div>
              </div>
            }
          </div>
        }

        @if (error()) {
          <div class="error-msg">{{ error() }}</div>
        }
      </main>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap');
    :host { display: block; min-height: 100vh; background: #f3f4f6; font-family: 'DM Sans', sans-serif; }
    .topbar { background: white; border-bottom: 1px solid #e5e7eb; padding: 0 32px; height: 64px; display: flex; align-items: center; gap: 20px; }
    .back-link { display: flex; align-items: center; gap: 6px; font-size: 14px; color: #6b7280; text-decoration: none; font-weight: 500; }
    .back-link:hover { color: #0f1e3d; }
    h1 { font-size: 18px; font-weight: 600; color: #0f1e3d; margin: 0; }
    .content { max-width: 1200px; margin: 0 auto; padding: 32px; }
    .accounts-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
    .account-card { background: white; border-radius: 12px; border: 1px solid #e5e7eb; padding: 20px; }
    .card-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
    .avatar { width: 40px; height: 40px; border-radius: 50%; background: #eff6ff; color: #1a3a6e; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 600; }
    .id-badge { font-size: 12px; color: #9ca3af; font-family: monospace; }
    h3 { font-size: 16px; font-weight: 600; color: #0f1e3d; margin: 0 0 4px; }
    .email, .mobile { font-size: 13px; color: #6b7280; margin: 0 0 2px; }
    .balance-row { display: flex; align-items: center; justify-content: space-between; margin: 14px 0 16px; padding: 10px 14px; background: #f8fafc; border-radius: 8px; }
    .balance-label { font-size: 12px; color: #6b7280; font-weight: 500; }
    .balance-amount { font-size: 16px; font-weight: 600; color: #0f1e3d; }
    .card-actions { display: flex; gap: 8px; }
    .btn { display: inline-flex; align-items: center; padding: 8px 16px; background: #0f1e3d; color: white; border-radius: 8px; font-size: 13px; font-weight: 500; text-decoration: none; flex: 1; justify-content: center; }
    .btn:hover { background: #1a3a6e; }
    .skeleton-card { background: white; border-radius: 12px; border: 1px solid #e5e7eb; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
    .sk-line { height: 14px; background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%); background-size: 200% 100%; animation: shimmer 1.4s infinite; border-radius: 6px; }
    .sk-line.short { width: 60%; }
    @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
    .empty-state { text-align: center; padding: 60px; color: #6b7280; }
    .error-msg { background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 12px 16px; color: #991b1b; font-size: 13px; margin-top: 16px; }
    .loading-state { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
  `]
})
export class AccountListComponent implements OnInit {
  accounts = signal<AccountResponse[]>([]);
  loading = signal(true);
  error = signal('');

  constructor(
    private accountApi: AccountApiService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.accountApi.getMyAccounts().subscribe({
      next: data => { this.accounts.set(data); this.loading.set(false); },
      error: (err: Error) => { this.error.set(err.message); this.loading.set(false); }
    });
  }
}
