import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { AccountApiService } from '../../../api/account-api.service';
import { AccountRequest, AccountResponse } from '../../core/models/account.model';
import { TransactionResponse } from '../../core/models/transaction.model';
import { TransactionApiService } from '../../../api/transaction-api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="dashboard">
      <!-- Header bar -->
      <header class="topbar">
        <div class="topbar-left">
          <div class="logo-mark">
            <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
              <path d="M8 28V16l12-8 12 8v12H8z" stroke="currentColor" stroke-width="2" fill="none"/>
              <rect x="15" y="20" width="4" height="8" fill="currentColor"/>
              <rect x="21" y="20" width="4" height="8" fill="currentColor"/>
            </svg>
          </div>
          <span class="brand-text">NexaBank</span>
        </div>
        <nav class="topbar-nav">
          <a routerLink="/dashboard" class="nav-link active">Dashboard</a>
          <a routerLink="/accounts" class="nav-link">Accounts</a>
          <a routerLink="/transactions" class="nav-link">Transactions</a>
          @if (!authService.isAdmin()) {
            <a routerLink="/transfers" class="nav-link">Transfer</a>
          }
          @if (authService.isAdmin()) {
            <a routerLink="/admin" class="nav-link admin-link">Admin</a>
          }
        </nav>
        <div class="topbar-right">
          <div class="user-chip">
            <div class="user-avatar">{{ usernameInitial() }}</div>
            <span class="username-text">{{ authService.username() }}</span>
            <span class="role-pill" [class.admin]="authService.isAdmin()">
              {{ authService.isAdmin() ? 'Admin' : 'Customer' }}
            </span>
          </div>
          <button class="logout-btn" (click)="authService.logout()">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M7 2H3a1 1 0 00-1 1v12a1 1 0 001 1h4M12 13l4-4-4-4M16 9H7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Sign out
          </button>
        </div>
      </header>

      <!-- Main content -->
      <main class="main-content">
        <!-- Welcome section -->
        <section class="welcome-section">
          <div class="welcome-text">
            <h1>Good {{ timeOfDay() }}, <span class="username-highlight">{{ authService.username() }}</span></h1>
            <p>Here's your financial overview for today.</p>
          </div>
          <div class="welcome-date">
            <span class="date-day">{{ today | date:'EEEE' }}</span>
            <span class="date-full">{{ today | date:'MMMM d, y' }}</span>
          </div>
        </section>

        <!-- Stats row -->
        <section class="stats-row">
          <div class="stat-card accent">
            <div class="stat-icon">
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <rect x="2" y="6" width="18" height="13" rx="2" stroke="currentColor" stroke-width="1.5"/>
                <path d="M6 6V4a2 2 0 014 0v2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                <circle cx="11" cy="12" r="2.5" stroke="currentColor" stroke-width="1.5"/>
              </svg>
            </div>
            <div class="stat-body">
              <span class="stat-label">Total Accounts</span>
              @if (loading()) {
                <div class="skeleton-line short"></div>
              } @else {
                <span class="stat-value">{{ accounts().length }}</span>
              }
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="1.5"/>
                <path d="M11 7v4l3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                <path d="M8 11h-2M7 7.5l1.5 1.5M7 14.5l1.5-1.5" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity="0.5"/>
              </svg>
            </div>
            <div class="stat-body">
              <span class="stat-label">Total Balance</span>
              @if (loading()) {
                <div class="skeleton-line"></div>
              } @else {
                <span class="stat-value">{{ totalBalance() | currency:'USD':'symbol':'1.2-2' }}</span>
              }
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon green">
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <path d="M11 3v16M7 6l4-3 4 3M7 16l4 3 4-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <div class="stat-body">
              <span class="stat-label">Transaction Volume</span>
              @if (loading()) {
                <div class="skeleton-line"></div>
              } @else {
                <span class="stat-value">{{ totalTxVolume() | currency:'USD':'symbol':'1.2-2' }}</span>
              }
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <path d="M4 17L9 12l4 4 5-7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <div class="stat-body">
              <span class="stat-label">Your Role</span>
              <span class="stat-value role-value" [class.admin-val]="authService.isAdmin()">
                {{ authService.isAdmin() ? 'Administrator' : 'Customer' }}
              </span>
            </div>
          </div>
        </section>

        <!-- Accounts & Transactions Tabs -->
        <section class="accounts-section">
          <div class="section-tabs">
            <button 
              class="tab-btn" 
              [class.active]="activeTab() === 'accounts'"
              (click)="activeTab.set('accounts')">
              Accounts
            </button>
            <button 
              class="tab-btn" 
              [class.active]="activeTab() === 'transactions'"
              (click)="activeTab.set('transactions')">
              Transactions
            </button>
          </div>

          <!-- Accounts Tab -->
          @if (activeTab() === 'accounts') {
            <div class="tab-content-wrapper">
              <div class="section-header">
                <h2>
                  @if (authService.isAdmin()) { All Bank Accounts } @else { Your Accounts }
                </h2>
                @if (authService.isAdmin()) {
                  <button type="button" class="action-btn primary" (click)="openCreateAccountModal()">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                    </svg>
                    New Account
                  </button>
                }
              </div>

              @if (loading()) {
                <div class="table-skeleton">
                  @for (i of [1,2,3]; track i) {
                    <div class="skeleton-row">
                      <div class="skeleton-line short"></div>
                      <div class="skeleton-line"></div>
                      <div class="skeleton-line short"></div>
                    </div>
                  }
                </div>
              } @else if (accounts().length === 0) {
                <div class="empty-state">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                    <circle cx="24" cy="24" r="20" stroke="#e5e7eb" stroke-width="2"/>
                    <path d="M16 28V20l8-5 8 5v8H16z" stroke="#d1d5db" stroke-width="1.5"/>
                    <rect x="20" y="24" width="3" height="4" fill="#d1d5db"/>
                    <rect x="25" y="24" width="3" height="4" fill="#d1d5db"/>
                  </svg>
                  <p>No accounts found.</p>
                  @if (authService.isAdmin()) {
                    <button type="button" class="action-btn primary small" (click)="openCreateAccountModal()">Create first account</button>
                  }
                </div>
              } @else {
                <div class="accounts-table-wrap">
                  <table class="accounts-table">
                    <thead>
                      <tr>
                        <th>Account ID</th>
                        <th>Account Holder</th>
                        <th>Email</th>
                        <th>Balance</th>
                        <th>Tx Volume</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (acc of accounts(); track acc.accountId) {
                        <tr>
                          <td><span class="account-id">#{{ acc.accountId }}</span></td>
                          <td>
                            <div class="account-holder">
                              <div class="holder-avatar">{{ acc.firstName[0] }}{{ acc.lastName[0] }}</div>
                              <div>
                                <span class="holder-name">{{ acc.firstName }} {{ acc.lastName }}</span>
                                <span class="holder-mobile">{{ acc.mobileNumber }}</span>
                              </div>
                            </div>
                          </td>
                          <td class="email-cell">{{ acc.emailId }}</td>
                          <td>
                            <span class="balance-value">{{ acc.balance | currency:'USD':'symbol':'1.2-2' }}</span>
                          </td>
                          <td class="tx-vol">{{ acc.totalTransactionValue | currency:'USD':'symbol':'1.2-2' }}</td>
                          <td>
                            <div class="row-actions">
                              <a [routerLink]="['/accounts', acc.accountId]" class="action-btn small">View</a>
                              @if (authService.isAdmin()) {
                                <a [routerLink]="['/admin/accounts', acc.accountId, 'edit']" class="action-btn small secondary">Edit</a>
                              }
                            </div>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            </div>
          }

          <!-- Transactions Tab -->
          @if (activeTab() === 'transactions') {
            <!--<div class="tab-content-wrapper">
              <app-transactions [showHeader]="false"></app-transactions>
            </div>-->

            <div class="tab-content-wrapper">
              <div class="section-header">
                <h2>
                  @if (authService.isAdmin()) { All Transactions } @else { Your Transactions }
                </h2>
                @if (authService.isAdmin()) {
                  <button type="button" class="action-btn primary" (click)="openCreateAccountModal()">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                    </svg>
                    New Account
                  </button>
                }
              </div>

              @if (loading()) {
                <div class="table-skeleton">
                  @for (i of [1,2,3]; track i) {
                    <div class="skeleton-row">
                      <div class="skeleton-line short"></div>
                      <div class="skeleton-line"></div>
                      <div class="skeleton-line short"></div>
                    </div>
                  }
                </div>
              } @else if (transactions().length === 0) {
                <div class="empty-state">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                    <circle cx="24" cy="24" r="20" stroke="#e5e7eb" stroke-width="2"/>
                    <path d="M16 28V20l8-5 8 5v8H16z" stroke="#d1d5db" stroke-width="1.5"/>
                    <rect x="20" y="24" width="3" height="4" fill="#d1d5db"/>
                    <rect x="25" y="24" width="3" height="4" fill="#d1d5db"/>
                  </svg>
                  <p>No transactions found.</p>
                </div>
              } @else {
                <div class="accounts-table-wrap">
                  <table class="accounts-table">
                    <thead>
                      <tr>
                        <th>Transaction ID</th>
                        <th>Account ID</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Reference ID</th>
                        <th>Date & Time</th>
                      </tr>
                    </thead>
                    <tbody>
                    @for (tx of transactions(); track tx.transactionId) {
                      <tr>
                        <td><span class="tx-id">#{{ tx.transactionId }}</span></td>
                        <td><span class="tx-accountId">#{{ tx.accountId }}</span></td>
                        <td>
                          <span class="type-badge" [class.credit]="tx.type === 'CREDIT'" [class.debit]="tx.type === 'DEBIT'">
                            {{ tx.type }}
                          </span>
                        </td>
                        <td>
                          <span class="amount" [class.credit]="tx.type === 'CREDIT'">
                            {{ (tx.type === 'CREDIT' ? '+' : '-') }}{{ tx.amount | currency:'USD':'symbol':'1.2-2' }}
                          </span>
                        </td>
                        <td><span class="ref-id">#{{ tx.referenceId }}</span></td>
                        <td class="timestamp">{{ tx.timestamp | date:'short' }}</td>
                      </tr>
                    }
                  </tbody>
                  </table>
                </div>
              }
            </div>
          }
        </section>

        @if (errorMessage()) {
          <div class="toast-error">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm-.75 3.75a.75.75 0 011.5 0v4a.75.75 0 01-1.5 0v-4zm.75 7a1 1 0 110-2 1 1 0 010 2z"/>
            </svg>
            {{ errorMessage() }}
          </div>
        }

        @if (successMessage()) {
          <div class="toast-success">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm3.35 4.85a.75.75 0 10-1.06-1.06L7.25 7.94 5.71 6.4a.75.75 0 10-1.06 1.06l2.07 2.07a.75.75 0 001.06 0l3.57-3.68z"/>
            </svg>
            {{ successMessage() }}
          </div>
        }
      </main>

      @if (showCreateAccountModal()) {
        <div class="modal-backdrop" (click)="closeCreateAccountModal()">
          <div class="modal-card" (click)="$event.stopPropagation()">
            <div class="modal-header">
              <div>
                <h3>Create New Account</h3>
                <p>Add a new bank account directly from the dashboard.</p>
              </div>
              <button type="button" class="icon-btn" (click)="closeCreateAccountModal()" aria-label="Close create account form">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M4.5 4.5l9 9M13.5 4.5l-9 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
              </button>
            </div>

            <form class="modal-form" (ngSubmit)="createAccount()">
              <div class="form-grid">
                <div class="field-group">
                  <label for="firstName">First Name</label>
                  <input id="firstName" name="firstName" type="text" [(ngModel)]="newAccountForm.firstName" placeholder="Jane" />
                </div>

                <div class="field-group">
                  <label for="lastName">Last Name</label>
                  <input id="lastName" name="lastName" type="text" [(ngModel)]="newAccountForm.lastName" placeholder="Doe" />
                </div>

                <div class="field-group field-span-2">
                  <label for="emailId">Email Address</label>
                  <input id="emailId" name="emailId" type="email" [(ngModel)]="newAccountForm.emailId" placeholder="jane.doe@example.com" />
                </div>

                <div class="field-group field-span-2">
                  <label for="address">Address</label>
                  <input id="address" name="address" type="text" [(ngModel)]="newAccountForm.address" placeholder="123 Main Street" />
                </div>

                <div class="field-group">
                  <label for="mobileNumber">Mobile Number</label>
                  <input id="mobileNumber" name="mobileNumber" type="tel" [(ngModel)]="newAccountForm.mobileNumber" placeholder="10-digit number" />
                </div>

                <div class="field-group">
                  <label for="initialBalance">Initial Balance</label>
                  <input id="initialBalance" name="initialBalance" type="number" min="0" step="0.01" [(ngModel)]="newAccountForm.initialBalance" placeholder="0.00" />
                </div>
              </div>

              @if (createAccountError()) {
                <div class="inline-error">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm-.75 3.75a.75.75 0 011.5 0v4a.75.75 0 01-1.5 0v-4zm.75 7a1 1 0 110-2 1 1 0 010 2z"/>
                  </svg>
                  {{ createAccountError() }}
                </div>
              }

              <div class="modal-actions">
                <button type="button" class="action-btn secondary" (click)="closeCreateAccountModal()">Cancel</button>
                <button type="submit" class="action-btn primary" [disabled]="createAccountLoading()">
                  @if (createAccountLoading()) {
                    Creating...
                  } @else {
                    Create Account
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');

    :host { display: block; min-height: 100vh; background: #f3f4f6; font-family: 'DM Sans', sans-serif; }

    /* ── Topbar ── */
    .topbar {
      display: flex; align-items: center; gap: 32px;
      background: white; border-bottom: 1px solid #e5e7eb;
      padding: 0 32px; height: 64px; position: sticky; top: 0; z-index: 100;
    }
    .topbar-left { display: flex; align-items: center; gap: 10px; margin-right: auto; }
    .logo-mark { color: #0f1e3d; }
    .brand-text { font-family: 'Instrument Serif', serif; font-size: 20px; color: #0f1e3d; }
    .topbar-nav { display: flex; gap: 4px; }
    .nav-link {
      padding: 6px 14px; border-radius: 8px; font-size: 14px; font-weight: 500;
      color: #6b7280; text-decoration: none; transition: background 0.15s, color 0.15s;
    }
    .nav-link:hover { background: #f3f4f6; color: #111827; }
    .nav-link.active { background: #eff6ff; color: #1a3a6e; }
    .admin-link { color: #7c3aed; }
    .admin-link:hover { background: #f5f3ff; color: #7c3aed; }

    .topbar-right { display: flex; align-items: center; gap: 12px; }
    .user-chip { display: flex; align-items: center; gap: 8px; }
    .user-avatar { width: 32px; height: 32px; border-radius: 50%; background: #0f1e3d; color: white; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; }
    .username-text { font-size: 14px; font-weight: 500; color: #111827; }
    .role-pill { font-size: 11px; font-weight: 500; padding: 2px 8px; border-radius: 20px; background: #e0f2fe; color: #0369a1; }
    .role-pill.admin { background: #ede9fe; color: #7c3aed; }
    .logout-btn {
      display: flex; align-items: center; gap: 6px; padding: 7px 14px;
      background: none; border: 1.5px solid #e5e7eb; border-radius: 8px;
      font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500;
      color: #6b7280; cursor: pointer; transition: border-color 0.15s, color 0.15s;
    }
    .logout-btn:hover { border-color: #ef4444; color: #ef4444; }

    /* ── Main ── */
    .main-content { max-width: 1200px; margin: 0 auto; padding: 32px 32px; }

    .welcome-section { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 28px; }
    .welcome-text h1 { font-family: 'Instrument Serif', serif; font-size: 32px; font-weight: 400; color: #0f1e3d; margin: 0 0 4px; }
    .username-highlight { color: #1a3a6e; font-style: italic; }
    .welcome-text p { color: #6b7280; font-size: 15px; margin: 0; }
    .welcome-date { text-align: right; }
    .date-day { display: block; font-size: 13px; color: #9ca3af; }
    .date-full { font-size: 15px; font-weight: 500; color: #374151; }

    /* ── Stats ── */
    .stats-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px; }
    .stat-card {
      background: white; border-radius: 12px; border: 1px solid #e5e7eb;
      padding: 20px; display: flex; align-items: flex-start; gap: 14px;
    }
    .stat-card.accent { background: #0f1e3d; border-color: #0f1e3d; }
    .stat-card.accent .stat-label { color: rgba(255,255,255,0.6); }
    .stat-card.accent .stat-value { color: white; }
    .stat-card.accent .stat-icon { background: rgba(255,255,255,0.1); color: white; }
    .stat-icon { width: 44px; height: 44px; border-radius: 10px; background: #f3f4f6; display: flex; align-items: center; justify-content: center; color: #4b5563; flex-shrink: 0; }
    .stat-icon.green { background: #f0fdf4; color: #16a34a; }
    .stat-body { display: flex; flex-direction: column; gap: 4px; }
    .stat-label { font-size: 12px; color: #6b7280; font-weight: 500; text-transform: uppercase; letter-spacing: 0.03em; }
    .stat-value { font-size: 22px; font-weight: 600; color: #0f1e3d; }
    .role-value { font-size: 16px; }
    .admin-val { color: #7c3aed; }

    /* ── Accounts section ── */
    .accounts-section { background: white; border-radius: 12px; border: 1px solid #e5e7eb; overflow: hidden; }
    .section-header { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px; border-bottom: 1px solid #f3f4f6; }
    .section-header h2 { font-size: 16px; font-weight: 600; color: #0f1e3d; margin: 0; }

    .section-tabs { display: flex; gap: 0; border-bottom: 1px solid #e5e7eb; background: #fafafa; padding: 0; }
    .tab-btn {
      flex: auto;
      padding: 14px 20px;
      background: none;
      border: none;
      border-bottom: 2px solid transparent;
      font-size: 14px;
      font-weight: 500;
      color: #6b7280;
      cursor: pointer;
      transition: all 0.15s;
      text-align: center;
    }
    .tab-btn:hover { background: #f3f4f6; color: #374151; }
    .tab-btn.active { color: #0f1e3d; border-bottom-color: #0f1e3d; background: white; }

    .tab-content-wrapper { padding: 20px 24px; }

    .action-btn {
      display: inline-flex; align-items: center; gap: 6px; padding: 8px 16px;
      background: #0f1e3d; color: white; border-radius: 8px; font-size: 13px;
      font-weight: 500; text-decoration: none; border: none; cursor: pointer; transition: background 0.15s;
    }
    .action-btn:hover { background: #1a3a6e; }
    .action-btn.secondary { background: white; color: #374151; border: 1.5px solid #e5e7eb; }
    .action-btn.secondary:hover { background: #f9fafb; }
    .action-btn.small { padding: 5px 12px; font-size: 12px; }
    .action-btn.primary.small { background: #0f1e3d; color: white; }

    .accounts-table-wrap { overflow-x: auto; }
    .accounts-table { width: 100%; border-collapse: collapse; }
    .accounts-table th { padding: 10px 16px; text-align: left; font-size: 11px; font-weight: 600; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid #f3f4f6; background: #fafafa; }
    .accounts-table td { padding: 14px 16px; border-bottom: 1px solid #f9fafb; font-size: 14px; }
    .accounts-table tr:last-child td { border-bottom: none; }
    .accounts-table tr:hover td { background: #fafafa; }

    .account-id { font-family: monospace; font-size: 13px; color: #6b7280; }
    .account-holder { display: flex; align-items: center; gap: 10px; }
    .holder-avatar { width: 34px; height: 34px; border-radius: 50%; background: #eff6ff; color: #1a3a6e; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600; flex-shrink: 0; }
    .holder-name { display: block; font-weight: 500; color: #111827; font-size: 14px; }
    .holder-mobile { display: block; font-size: 12px; color: #9ca3af; }
    .email-cell { color: #6b7280; font-size: 13px; }
    .balance-value { font-weight: 600; color: #0f1e3d; }
    .tx-vol { color: #6b7280; font-size: 13px; }
    .row-actions { display: flex; gap: 6px; }

    .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 60px 20px; gap: 12px; }
    .empty-state p { color: #6b7280; font-size: 15px; margin: 0; }

    /* Skeletons */
    .skeleton-line { height: 14px; background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%); background-size: 200% 100%; animation: shimmer 1.4s infinite; border-radius: 6px; width: 100%; }
    .skeleton-line.short { width: 60%; }
    .table-skeleton { padding: 16px 24px; display: flex; flex-direction: column; gap: 16px; }
    .skeleton-row { display: flex; gap: 16px; align-items: center; }
    @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }

    .toast-error {
      display: flex; align-items: center; gap: 8px;
      background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px;
      padding: 12px 16px; color: #991b1b; font-size: 13px; margin-top: 16px;
    }

    .toast-success {
      display: flex; align-items: center; gap: 8px;
      background: #f0fdf4; border: 1px solid #86efac; border-radius: 8px;
      padding: 12px 16px; color: #166534; font-size: 13px; margin-top: 16px;
    }

    .modal-backdrop {
      position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45);
      display: flex; align-items: center; justify-content: center;
      padding: 24px; z-index: 200;
      backdrop-filter: blur(4px);
    }

    .modal-card {
      width: min(720px, 100%);
      background: white; border-radius: 20px; border: 1px solid #e5e7eb;
      box-shadow: 0 24px 80px rgba(15, 23, 42, 0.18);
      overflow: hidden;
    }

    .modal-header {
      display: flex; align-items: flex-start; justify-content: space-between;
      gap: 20px; padding: 24px 24px 16px;
      border-bottom: 1px solid #f3f4f6;
    }

    .modal-header h3 {
      margin: 0 0 4px;
      font-size: 20px;
      font-weight: 600;
      color: #0f1e3d;
    }

    .modal-header p {
      margin: 0;
      font-size: 14px;
      color: #6b7280;
    }

    .icon-btn {
      display: inline-flex; align-items: center; justify-content: center;
      width: 36px; height: 36px; border-radius: 10px;
      border: 1px solid #e5e7eb; background: white; color: #6b7280; cursor: pointer;
    }

    .icon-btn:hover { background: #f9fafb; color: #111827; }

    .modal-form { padding: 20px 24px 24px; }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }

    .field-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .field-group label {
      font-size: 13px;
      font-weight: 500;
      color: #374151;
    }

    .field-group input {
      width: 100%;
      border: 1.5px solid #e5e7eb;
      border-radius: 10px;
      padding: 12px 14px;
      font-family: 'DM Sans', sans-serif;
      font-size: 14px;
      color: #111827;
      background: white;
      transition: border-color 0.15s, box-shadow 0.15s;
    }

    .field-group input:focus {
      outline: none;
      border-color: #1a3a6e;
      box-shadow: 0 0 0 3px rgba(26, 58, 110, 0.08);
    }

    .field-span-2 { grid-column: span 2; }

    .inline-error {
      display: flex; align-items: center; gap: 8px;
      background: #fef2f2; border: 1px solid #fecaca; border-radius: 10px;
      padding: 12px 14px; color: #991b1b; font-size: 13px; margin-top: 16px;
    }

    .modal-actions {
      display: flex; justify-content: flex-end; gap: 12px; margin-top: 20px;
    }

    @media (max-width: 900px) { .stats-row { grid-template-columns: repeat(2,1fr); } }
    @media (max-width: 700px) {
      .form-grid { grid-template-columns: 1fr; }
      .field-span-2 { grid-column: span 1; }
      .modal-actions { flex-direction: column-reverse; }
      .modal-actions .action-btn { justify-content: center; width: 100%; }
    }
    @media (max-width: 600px) {
      .stats-row { grid-template-columns: 1fr; }
      .main-content { padding: 16px; }
      .section-header { flex-direction: column; align-items: stretch; gap: 12px; }
      .modal-backdrop { padding: 16px; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  accounts = signal<AccountResponse[]>([]);
  loading = signal(true);
  errorMessage = signal('');
  successMessage = signal('');
  activeTab = signal<'accounts' | 'transactions'>('accounts');
  today = new Date();
  transactions = signal<TransactionResponse[]>([]);
  showCreateAccountModal = signal(false);
  createAccountLoading = signal(false);
  createAccountError = signal('');
  newAccountForm = {
    firstName: '',
    lastName: '',
    address: '',
    mobileNumber: '',
    emailId: '',
    initialBalance: ''
  };
  private pendingRequests = 0;

  constructor(
    public authService: AuthService,
    private accountApi: AccountApiService,
    private transactionApi: TransactionApiService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  usernameInitial(): string {
    return (this.authService.username() || 'U')[0].toUpperCase();
  }

  timeOfDay(): string {
    const h = new Date().getHours();
    if (h < 12) return 'morning';
    if (h < 18) return 'afternoon';
    return 'evening';
  }

  totalBalance(): number {
    return this.accounts().reduce((sum, a) => sum + (a.balance || 0), 0);
  }

  totalTxVolume(): number {
    return this.accounts().reduce((sum, a) => sum + (a.totalTransactionValue || 0), 0);
  }

  openCreateAccountModal(): void {
    this.createAccountError.set('');
    this.showCreateAccountModal.set(true);
  }

  closeCreateAccountModal(): void {
    if (this.createAccountLoading()) {
      return;
    }

    this.showCreateAccountModal.set(false);
    this.createAccountError.set('');
    this.resetCreateAccountForm();
  }

  createAccount(): void {
    if (!this.authService.isAdmin()) {
      return;
    }

    const firstName = this.newAccountForm.firstName.trim();
    const lastName = this.newAccountForm.lastName.trim();
    const address = this.newAccountForm.address.trim();
    const emailId = this.newAccountForm.emailId.trim().toLowerCase();
    const mobileNumber = this.newAccountForm.mobileNumber.replace(/\D/g, '');
    const initialBalanceValue = this.newAccountForm.initialBalance;
    const initialBalance = initialBalanceValue === '' ? 0 : Number(initialBalanceValue);
    const totalTransactionValue = initialBalance;

    if (!firstName || !lastName || !address || !emailId || !mobileNumber) {
      this.createAccountError.set('Please fill in all required fields.');
      return;
    }

    if (mobileNumber.length !== 10) {
      this.createAccountError.set('Mobile number must be exactly 10 digits.');
      return;
    }

    if (!emailId.includes('@')) {
      this.createAccountError.set('Please enter a valid email address.');
      return;
    }

    if (Number.isNaN(initialBalance) || initialBalance < 0) {
      this.createAccountError.set('Initial balance must be a valid number greater than or equal to 0.');
      return;
    }

    if (Number.isNaN(totalTransactionValue) || totalTransactionValue < 0) {
      this.createAccountError.set('Total transaction value must be a valid number greater than or equal to 0.');
      return;
    }

    const request: AccountRequest = {
      firstName,
      lastName,
      address,
      emailId,
      mobileNumber,
      initialBalance,
      totalTransactionValue
    };

    this.createAccountLoading.set(true);
    this.createAccountError.set('');

    this.accountApi.createAccount(request).subscribe({
      next: account => {
        this.createAccountLoading.set(false);
        this.accounts.update(accs => [account, ...accs].sort((a, b) => b.accountId - a.accountId));
        this.showCreateAccountModal.set(false);
        this.resetCreateAccountForm();
        this.showSuccessMessage(`Account #${account.accountId} created for ${account.firstName} ${account.lastName}.`);
      },
      error: (err: Error) => {
        this.createAccountLoading.set(false);
        this.createAccountError.set(err.message || 'Failed to create account.');
      }
    });
  }

  private loadDashboardData(): void {
    this.errorMessage.set('');
    this.loadAccounts();
    this.loadTransactions();
  }

  private loadAccounts(): void {
    this.startRequest();

    const request$ = this.authService.isAdmin()
      ? this.accountApi.getAllAccounts()
      : this.accountApi.getMyAccounts();

    request$.subscribe({
      next: accs => {
        this.accounts.set([...accs].sort((a, b) => b.accountId - a.accountId));
        this.finishRequest();
      },
      error: (err: Error) => {
        this.errorMessage.set(err.message || 'Failed to load accounts.');
        this.finishRequest();
      }
    });
  }

  private loadTransactions(): void {
    this.startRequest();

    const request$ = this.transactionApi.getMyTransactions();

    request$.subscribe({
      next: txs => {
        this.transactions.set([...txs].sort((a, b) => b.timestamp - a.timestamp));
        this.finishRequest();
      },
      error: (err: Error) => {
        this.errorMessage.set(err.message || 'Failed to load transactions.');
        this.finishRequest();
      }
    });
  }

  private startRequest(): void {
    this.pendingRequests += 1;
    this.loading.set(true);
  }

  private finishRequest(): void {
    this.pendingRequests = Math.max(0, this.pendingRequests - 1);
    this.loading.set(this.pendingRequests > 0);
  }

  private resetCreateAccountForm(): void {
    this.newAccountForm = {
      firstName: '',
      lastName: '',
      address: '',
      mobileNumber: '',
      emailId: '',
      initialBalance: ''
    };
  }

  private showSuccessMessage(message: string): void {
    this.successMessage.set(message);
    window.setTimeout(() => {
      if (this.successMessage() === message) {
        this.successMessage.set('');
      }
    }, 4000);
  }
}
