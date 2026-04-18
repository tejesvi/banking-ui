import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { TransactionResponse, TransactionType, TransferRequest, TransferResponse } from '../app/core/models/transaction.model';

@Injectable({ providedIn: 'root' })
export class TransactionApiService {
  private readonly base = `${environment.apiUrl}/transactions`;
  constructor(private http: HttpClient) {}

  /** GET /transactions — ADMIN only, returns all transactions */
  getAllTransactions(): Observable<TransactionResponse[]> {
    return this.http.get<TransactionResponse[]>(`${this.base}`);
  }

  /** GET /my-transactions — ADMIN/User, returns all transactions Based on Logged in User */
  getMyTransactions(): Observable<TransactionResponse[]> {
    return this.http.get<TransactionResponse[]>(`${this.base}/my-transactions`);
  }

  /** GET /transactions/{id} */
  getTransaction(id: number): Observable<TransactionResponse> {
    return this.http.get<TransactionResponse>(`${this.base}/${id}`);
  }

  /** GET /transactions/account/{accountId} */
  getByAccount(accountId: number): Observable<TransactionResponse[]> {
    return this.http.get<TransactionResponse[]>(`${this.base}/account/${accountId}`);
  }

  /** GET /transactions/account/{accountId}/type?type=CREDIT|DEBIT */
  getByType(accountId: number, type: TransactionType): Observable<TransactionResponse[]> {
    const params = new HttpParams().set('type', type);
    return this.http.get<TransactionResponse[]>(`${this.base}/account/${accountId}/type`, { params });
  }

  /** GET /transactions/account/{accountId}/range?startTime=...&endTime=... */
  getByTimeRange(accountId: number, startTime: number, endTime: number): Observable<TransactionResponse[]> {
    const params = new HttpParams()
      .set('startTime', startTime.toString())
      .set('endTime', endTime.toString());
    return this.http.get<TransactionResponse[]>(`${this.base}/account/${accountId}/range`, { params });
  }
}

@Injectable({ providedIn: 'root' })
export class TransferApiService {
  private readonly base = `${environment.apiUrl}/transfers`;
  constructor(private http: HttpClient) {}

  /** POST /transfers — USER role only */
  transfer(request: TransferRequest): Observable<TransferResponse> {
    return this.http.post<TransferResponse>(this.base, request);
  }

  /** GET /transfers/{id} */
  getTransfer(id: number): Observable<TransferResponse> {
    return this.http.get<TransferResponse>(`${this.base}/${id}`);
  }
}
