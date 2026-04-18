// Matches AccountResponse DTO
export interface AccountResponse {
  accountId: number;
  firstName: string;
  lastName: string;
  address: string;
  mobileNumber: string;
  emailId: string;
  balance: number;
  totalTransactionValue: number;
  createdTimestamp: number;
}

// Matches AccountRequest DTO
export interface AccountRequest {
  firstName: string;
  lastName: string;
  address: string;
  mobileNumber: string; // 10-digit regex validated
  emailId: string;
  initialBalance?: number;
  totalTransactionValue?: number;
}

// Matches TransactionType enum
export type TransactionType = 'CREDIT' | 'DEBIT';

// Matches TransactionResponse DTO
export interface TransactionResponse {
  transactionId: number;
  accountId: number;
  amount: number;
  type: TransactionType;
  timestamp: number;
  referenceId: number;
}

// Matches TransferRequest DTO
export interface TransferRequest {
  sourceAccountId: number;
  targetAccountId: number;
  amount: number; // min 0.01
}

// Matches TransferResponse DTO
export interface TransferResponse {
  transferId: number;
  sourceAccountId: number;
  targetAccountId: number;
  amount: number;
  timestamp: number;
  accepted: boolean;
}
