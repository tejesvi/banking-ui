import { Component, OnInit, signal, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { TransactionApiService } from '../../../api/transaction-api.service';
import { AccountApiService } from '../../../api/account-api.service';
import { TransactionResponse } from '../../core/models/transaction.model';
import { AccountResponse } from '../../core/models/account.model';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div [class.page]="showHeader" [class.transactions-wrapper]="!showHeader">
      <!-- Header with back button (only shown when standalone) -->
      @if (showHeader) {
        <header class="topbar">
          <a routerLink="/dashboard" class="back-link">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M11 4L6 9l5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Dashboard
          </a>
          <h1>Transactions</h1>
        </header>
      }

      <!-- Main content -->
      <main [class.content]="showHeader" [class.table-content]="!showHeader">
        <div class="transactions-container">
      <!-- Tab selector -->
      <div class="tabs-header">
        <button 
          class="tab-btn" 
          [class.active]="selectedTab() === 'all'"
          (click)="selectedTab.set('all')">
          @if (authService.isAdmin()) { All Transactions } @else { My Transactions }
        </button>
        @if (authService.isAdmin()) {
          <button 
            class="tab-btn" 
            [class.active]="selectedTab() === 'byAccount'"
            (click)="selectAccountTab()">
            By Account
          </button>
        }
      </div>

      <!-- Tab content -->
      <div class="tab-content">
        <!-- All Transactions Tab -->
        @if (selectedTab() === 'all') {
          <div class="transactions-tab">
            @if (loading()) {
              <div class="table-skeleton">
                @for (i of [1,2,3,4,5]; track i) {
                  <div class="skeleton-row">
                    <div class="skeleton-line short"></div>
                    <div class="skeleton-line"></div>
                    <div class="skeleton-line short"></div>
                    <div class="skeleton-line short"></div>
                  </div>
                }
              </div>
            } @else if (transactions().length === 0) {
              <div class="empty-state">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                  <circle cx="24" cy="24" r="20" stroke="#e5e7eb" stroke-width="2"/>
                  <path d="M16 24h16M24 16v16" stroke="#d1d5db" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                <p>No transactions found.</p>
              </div>
            } @else {
              <div class="table-wrapper">
                <table class="transactions-table">
                  <thead>
                    <tr>
                      <th>Transaction ID</th>
                      <th>Account ID</th>
                      @if (authService.isAdmin()) {
                        <th>Account Holder</th>
                      }
                      <th>Type</th>
                      <th>Amount</th>
                      <th>Date & Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (tx of transactions(); track tx.transactionId) {
                      <tr>
                        <td><span class="tx-id">#{{ tx.transactionId }}</span></td>
                        <td><span class="account-id">#{{ tx.accountId }}</span></td>
                        @if (authService.isAdmin()) {
                          <td>
                            <div class="account-holder">
                              <div class="holder-avatar">{{ getAccountInitials(tx.accountId) }}</div>
                              <div>
                                <span class="holder-name">{{ getAccountFullName(tx.accountId) }}</span>
                                <span class="holder-mobile">{{ getAccountMobile(tx.accountId) }}</span>
                              </div>
                            </div>
                          </td>
                        }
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
                        <td class="timestamp">{{ tx.timestamp | date:'short' }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        }

        <!-- By Account Tab (Admin only) -->
        @if (authService.isAdmin() && selectedTab() === 'byAccount') {
          <div class="by-account-tab">
            <div class="account-selector">
              <label for="account-select">Select Account:</label>
              <select 
                id="account-select"
                [(ngModel)]="selectedAccountId"
                (change)="loadAccountTransactions()">
                <option [value]="null">-- All Accounts --</option>
                @for (acc of accounts(); track acc.accountId) {
                  <option [value]="acc.accountId">
                    #{{ acc.accountId }} - {{ acc.firstName }} {{ acc.lastName }}
                  </option>
                }
              </select>
            </div>

            @if (loading()) {
              <div class="table-skeleton">
                @for (i of [1,2,3,4,5]; track i) {
                  <div class="skeleton-row">
                    <div class="skeleton-line short"></div>
                    <div class="skeleton-line"></div>
                    <div class="skeleton-line short"></div>
                    <div class="skeleton-line short"></div>
                  </div>
                }
              </div>
            } @else if (accountTransactions().length === 0) {
              <div class="empty-state">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                  <circle cx="24" cy="24" r="20" stroke="#e5e7eb" stroke-width="2"/>
                  <path d="M16 24h16M24 16v16" stroke="#d1d5db" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                <p>No transactions found for this account.</p>
              </div>
            } @else {
              <div class="table-wrapper">
                <table class="transactions-table">
                  <thead>
                    <tr>
                      <th>Transaction ID</th>
                      <th>Type</th>
                      <th>Amount</th>
                      <th>Reference ID</th>
                      <th>Date & Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (tx of accountTransactions(); track tx.transactionId) {
                      <tr>
                        <td><span class="tx-id">#{{ tx.transactionId }}</span></td>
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
      </div>

      @if (errorMessage()) {
        <div class="toast-error">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm-.75 3.75a.75.75 0 011.5 0v4a.75.75 0 01-1.5 0v-4zm.75 7a1 1 0 110-2 1 1 0 010 2z"/>
          </svg>
          {{ errorMessage() }}
        </div>
      }
        </div>
      </main>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap');
    
    :host { display: block; min-height: 100vh; background: #f3f4f6; font-family: 'DM Sans', sans-serif; }

    /* ── Page Layout ── */
    .page { display: flex; flex-direction: column; min-height: 100vh; }

    .topbar {
      background: white;
      border-bottom: 1px solid #e5e7eb;
      padding: 0 32px;
      height: 64px;
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .back-link {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;
      color: #6b7280;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.15s;
    }

    .back-link:hover { color: #0f1e3d; }

    h1 {
      font-size: 18px;
      font-weight: 600;
      color: #0f1e3d;
      margin: 0;
    }

    .content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 32px;
      width: 100%;
    }

    .table-content {
      padding: 0;
    }

    .transactions-wrapper {
      display: block;
    }

    /* ── Transactions Container ── */
    .transactions-container {
      background: white;
      border-radius: 12px;
      border: 1px solid #e5e7eb;
      overflow: hidden;
    }

    .tabs-header {
      display: flex;
      gap: 0;
      border-bottom: 1px solid #e5e7eb;
      background: #fafafa;
      padding: 0;
    }

    .tab-btn {
      flex: 1;
      padding: 14px 20px;
      background: none;
      border: none;
      border-bottom: 2px solid transparent;
      font-size: 14px;
      font-weight: 500;
      color: #6b7280;
      cursor: pointer;
      transition: all 0.15s;
    }

    .tab-btn:hover {
      background: #f3f4f6;
      color: #374151;
    }

    .tab-btn.active {
      color: #0f1e3d;
      border-bottom-color: #0f1e3d;
      background: white;
    }

    .tab-content {
      padding: 20px 24px;
    }

    .transactions-tab,
    .by-account-tab {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .account-selector {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .account-selector label {
      font-size: 14px;
      font-weight: 500;
      color: #374151;
    }

    .account-selector select {
      padding: 8px 12px;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      font-size: 14px;
      font-family: 'DM Sans', sans-serif;
      color: #374151;
      background: white;
      cursor: pointer;
      transition: border-color 0.15s;
    }

    .account-selector select:hover {
      border-color: #d1d5db;
    }

    .account-selector select:focus {
      outline: none;
      border-color: #0f1e3d;
      box-shadow: 0 0 0 3px rgba(15, 30, 61, 0.1);
    }

    .table-wrapper {
      overflow-x: auto;
    }

    .transactions-table {
      width: 100%;
      border-collapse: collapse;
    }

    .transactions-table th {
      padding: 12px 16px;
      text-align: left;
      font-size: 11px;
      font-weight: 600;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      border-bottom: 1px solid #f3f4f6;
      background: #fafafa;
    }

    .transactions-table td {
      padding: 14px 16px;
      border-bottom: 1px solid #f9fafb;
      font-size: 14px;
    }

    .transactions-table tr:last-child td {
      border-bottom: none;
    }

    .transactions-table tr:hover td {
      background: #fafafa;
    }

    .tx-id,
    .account-id,
    .ref-id {
      font-family: monospace;
      font-size: 13px;
      color: #6b7280;
    }

    .account-holder {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .holder-avatar {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: #eff6ff;
      color: #1a3a6e;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      font-weight: 600;
      flex-shrink: 0;
    }

    .holder-name {
      display: block;
      font-weight: 500;
      color: #111827;
      font-size: 14px;
    }

    .holder-mobile {
      display: block;
      font-size: 12px;
      color: #9ca3af;
    }

    .type-badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .type-badge.credit {
      background: #ecfdf5;
      color: #065f46;
    }

    .type-badge.debit {
      background: #fef2f2;
      color: #991b1b;
    }

    .amount {
      font-weight: 600;
      color: #0f1e3d;
    }

    .amount.credit {
      color: #16a34a;
    }

    .timestamp {
      color: #6b7280;
      font-size: 13px;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      gap: 12px;
    }

    .empty-state p {
      color: #6b7280;
      font-size: 15px;
      margin: 0;
    }

    .skeleton-line {
      height: 14px;
      background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
      border-radius: 6px;
      width: 100%;
    }

    .skeleton-line.short {
      width: 60%;
    }

    .table-skeleton {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .skeleton-row {
      display: flex;
      gap: 16px;
      align-items: center;
    }

    @keyframes shimmer {
      0% { background-position: -200% 0; }
      100% { background-position: 200% 0; }
    }

    .toast-error {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: 8px;
      padding: 12px 16px;
      color: #991b1b;
      font-size: 13px;
      margin-top: 16px;
    }
  `]
})
export class TransactionsComponent implements OnInit {
  @Input() showHeader = true;

  selectedTab = signal<'all' | 'byAccount'>('all');
  transactions = signal<TransactionResponse[]>([]);
  accountTransactions = signal<TransactionResponse[]>([]);
  accounts = signal<AccountResponse[]>([]);
  loading = signal(true);
  errorMessage = signal('');
  selectedAccountId: number | null = null;

  constructor(
    public authService: AuthService,
    private transactionApi: TransactionApiService,
    private accountApi: AccountApiService
  ) {}

  ngOnInit(): void {
    this.loadTransactions();
    if (this.authService.isAdmin()) {
      this.loadAllAccounts();
    }
  }

  loadTransactions(): void {
    this.loading.set(true);
    this.errorMessage.set('');

      // User: load transactions for all their accounts
      this.accountApi.getMyAccounts().subscribe({
        next: accs => {
          this.accounts.set(accs);
          const allTxs: TransactionResponse[] = [];
          let completed = 0;

          if (accs.length === 0) {
            this.transactions.set([]);
            this.loading.set(false);
            return;
          }

          accs.forEach(acc => {
            this.transactionApi.getByAccount(acc.accountId).subscribe({
              next: txs => {
                allTxs.push(...txs);
                completed++;
                if (completed === accs.length) {
                  // Sort by timestamp descending
                  allTxs.sort((a, b) => b.timestamp - a.timestamp);
                  this.transactions.set(allTxs);
                  this.loading.set(false);
                }
              },
              error: () => {
                completed++;
                if (completed === accs.length) {
                  this.transactions.set(allTxs);
                  this.loading.set(false);
                }
              }
            });
          });
        },
        error: (err: Error) => {
          this.errorMessage.set('Failed to load accounts');
          this.loading.set(false);
        }
      });
  }

  loadAllAccounts(): void {
    this.accountApi.getMyAccounts().subscribe({
      next: accs => {
        this.accounts.set(accs);
      },
      error: () => {
        this.errorMessage.set('Failed to load accounts');
      }
    });
  }

  selectAccountTab(): void {
    this.selectedTab.set('byAccount');
    if (this.selectedAccountId) {
      this.loadAccountTransactions();
    }
  }

  loadAccountTransactions(): void {
    if (!this.selectedAccountId) {
      this.accountTransactions.set([]);
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.transactionApi.getByAccount(this.selectedAccountId).subscribe({
      next: txs => {
        txs.sort((a, b) => b.timestamp - a.timestamp);
        this.accountTransactions.set(txs);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.errorMessage.set('Failed to load transactions for selected account');
        this.loading.set(false);
      }
    });
  }

  getAccountInitials(accountId: number): string {
    const account = this.accounts().find(a => a.accountId === accountId);
    return account ? `${account.firstName[0]}${account.lastName[0]}`.toUpperCase() : '?';
  }

  getAccountFullName(accountId: number): string {
    const account = this.accounts().find(a => a.accountId === accountId);
    return account ? `${account.firstName} ${account.lastName}` : 'N/A';
  }

  getAccountMobile(accountId: number): string {
    const account = this.accounts().find(a => a.accountId === accountId);
    return account ? account.mobileNumber : 'N/A';
  }
}
