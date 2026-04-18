// Matches AccountRequest DTO
export interface TransactionRequest {
  firstName: string;
  lastName: string;
  address: string;
  mobileNumber: string; // 10-digit regex validated
  emailId: string;
  initialBalance?: number;
}

// Matches TransactionType enum
export type TransactionType = 'CREDIT' | 'DEBIT';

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

// Matches TransactionResponse DTO
export interface TransactionResponse {
  transactionId: number;
  accountId: number;
  amount: number;
  type: TransactionType;
  timestamp: number;
  referenceId: number;
}