import { Component, ElementRef, Input, OnInit, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from 'src/app/core/auth/auth.service';
import { AccountResponse, TransferRequest } from 'src/app/core/models/transfer.model';
import { TransferResponse } from 'src/app/core/models/transfer.model';
import { TransfersApiService } from 'src/api/transfers-api.service';
import { FormsModule } from '@angular/forms';
import { AccountApiService } from 'src/api/account-api.service';

@Component({
  selector: 'app-transfers',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div [class.page]="showHeader" [class.transfers-wrapper]="!showHeader">
      <!-- Header with back button (only shown when standalone) -->
      @if (showHeader) {
        <header class="topbar">
          <a routerLink="/dashboard" class="back-link">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M11 4L6 9l5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            Dashboard
          </a>
          <h1>Transfers</h1>
         <div class="row-actions">
            <button class="action-btn small" (click)="myDialog.showModal()">Transfer</button>
        </div>
        </header>
      }

      <dialog #myDialog class="popup-box">    
        <header class="topbar">
          <h1>Who Would you like to transfer to?</h1>
          <div class="popup-row-actions">
            <button class="action-btn small" (click)="myDialog.close()">Close</button>
          </div>
        </header>
        <main class="content">
            <table class="transactions-table">
                <thead>
                    <tr>
                        <th>Enter the account number of the recipient:</th>
                        <th><input type="text" [(ngModel)]="targetAccountId" placeholder="Enter Account Number..." class="custom-input"></th>
                    </tr>
                    <tr>
                        <th>Enter the amount to transfer:</th>
                        <th><input type="text" [(ngModel)]="amount" placeholder="Enter Amount..." class="custom-input"></th>
                    </tr>
                    <tr>
                        <th colspan="2">
                            <button class="action-btn primary small" (click)="createTransfer()">Submit Transfer</button>
                        </th>
                    </tr>
                </thead>    
            </table>
        </main>
    </dialog>

      <!-- Main content -->
      <main [class.content]="showHeader" [class.table-content]="!showHeader">
        <div class="transfers-container">
      <!-- Tab content -->
      <div class="tab-content">
        <!-- All Transfers Tab -->

          <div class="transfers-tab">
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
            } @else if (transfers().length === 0) {
              <div class="empty-state">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                  <circle cx="24" cy="24" r="20" stroke="#e5e7eb" stroke-width="2"/>
                  <path d="M16 24h16M24 16v16" stroke="#d1d5db" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
                <p>No transfers found.</p>
              </div>
            } @else {
              <div class="table-wrapper">
                <table class="transactions-table">
                  <thead>
                    <tr>
                      <th>Transfer ID</th>
                      <th>SourceAccountId ID</th>
                      <th>TargetAccountId</th>
                      <th>Amount</th>
                      <th>Date & Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (tx of transfers(); track tx.transferId) {
                      <tr>
                        <td><span class="tx-id">#{{ tx.transferId}}</span></td>
                        <td><span class="tx-id">#{{ tx.sourceAccountId }}</span></td>
                        <td><span class="account-id">#{{ tx.targetAccountId }}</span></td>
                        <td><span class="amount" >{{ tx.amount | currency:'USD':'symbol':'1.2-2' }}</span></td>
                        <td class="timestamp">{{ tx.timestamp | date:'short' }}</td>
                        <td>
                          <span class="status-badge" [class.accepted]="tx.accepted" [class.rejected]="!tx.accepted">
                            {{ tx.accepted ? 'Accepted' : 'Rejected' }}
                          </span>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>

      </div>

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

    .transfers-wrapper {
      display: block;
    }

    /* ── Transfers Container ── */
    .transfers-container {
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

    .transfers-tab,
    .by-account-tab {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    /*.account-selector {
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
    }*/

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

    /*.account-holder {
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
    }*/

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

    .row-actions { display: flex; gap: 6px; margin-left: 68%; }

    .popup-row-actions { display: flex; gap: 6px; margin-left: 40%; }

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

    .popup-box {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
      min-width: 300px;
      text-align: center;
      position: fixed;
      top: 25%;
      left: 25%;
      width: 50%;
      height: 50%;
    }

    .container {
      padding: 20px;
    }

    .custom-input {
      padding: 10px;
      border: 2px solid #ccc;
      border-radius: 4px;
      outline: none;
      transition: border-color 0.3s;
    }

    .custom-input:focus {
      border-color: #007bff;
    }

  `]
})
export class TransfersComponent implements OnInit {
  @Input() showHeader = true;
  transfers = signal<TransferResponse[]>([]);
  loading = signal(true);
  error = signal('');
  targetAccountId: string = '';
  amount: string = '';
  accounts = signal<AccountResponse[]>([]);
  @ViewChild('myDialog') dialog!: ElementRef<HTMLDialogElement>;

  constructor(
    private transferApi: TransfersApiService,
    public authService: AuthService,
    private accountApi: AccountApiService
  ) {}

  ngOnInit(): void {
    this.accountApi.getMyAccounts().subscribe({
      next: accs => {
        this.accounts.set(accs);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.error.set(err.message);
        this.loading.set(false);
      }
    });
    this.transferApi.getMyTransfer().subscribe({
      next: data => 
        { 
            this.transfers.set(data); 
            this.loading.set(false); 
        },
      error: (err: Error) => { this.error.set(err.message); this.loading.set(false); }
    });
  }
   
    createTransfer(): void { 
        const amountNum = parseFloat(this.amount);
        if (isNaN(amountNum) || amountNum <= 0) {
            this.error.set('Please enter a valid amount greater than 0.');
            return;
        }

        const request: TransferRequest = {
            sourceAccountId: this.accounts()[0]?.accountId || 0, // Assuming the first account is the source
            targetAccountId: parseInt(this.targetAccountId),
            amount: amountNum
        };

        this.transferApi.createTransfer(request).subscribe({
            next: response => {
                // Optionally, refresh the transfers list or show a success message
                this.ngOnInit(); // Refresh the list of transfers
                this.error.set(''); // Clear any previous errors
                alert('Transfer successful!');
                this.dialog.nativeElement.close(); // Close the dialog after successful transfer
            },
            error: (err: Error) => {
                this.error.set(err.message);
            }
        });
    }

}