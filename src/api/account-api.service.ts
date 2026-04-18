import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { AccountRequest, AccountResponse } from '../app/core/models/account.model';

@Injectable({ providedIn: 'root' })
export class AccountApiService {

  private readonly base = `${environment.apiUrl}/accounts`;

  constructor(private http: HttpClient) {}

  /** POST /accounts — ADMIN only */
  createAccount(request: AccountRequest): Observable<AccountResponse> {
    return this.http.post<AccountResponse>(this.base, request);
  }

  /** GET /accounts/{id} */
  getAccount(accountId: number): Observable<AccountResponse> {
    return this.http.get<AccountResponse>(`${this.base}/${accountId}`);
  }

  /** GET /accounts/all */
  getAllAccounts(): Observable<AccountResponse[]> {
    return this.http.get<AccountResponse[]>(`${this.base}/all`);
  }

   /** GET /accounts/my-accounts */
  getMyAccounts(): Observable<AccountResponse[]> {
    return this.http.get<AccountResponse[]>(`${this.base}/my-accounts`);
  }

  /** POST /accounts/{id}/deposit?amount=... */
  deposit(accountId: number, amount: number): Observable<void> {
    const params = new HttpParams().set('amount', amount.toString());
    return this.http.post<void>(`${this.base}/${accountId}/deposit`, null, { params });
  }

  /** POST /accounts/{id}/withdraw?amount=... */
  withdraw(accountId: number, amount: number): Observable<void> {
    const params = new HttpParams().set('amount', amount.toString());
    return this.http.post<void>(`${this.base}/${accountId}/withdraw`, null, { params });
  }

  /** PUT /accounts/{id} — ADMIN only */
  updateAccount(accountId: number, request: AccountRequest): Observable<AccountResponse> {
    return this.http.put<AccountResponse>(`${this.base}/${accountId}`, request);
  }

  /** DELETE /accounts/{id} — ADMIN only */
  deleteAccount(accountId: number): Observable<string> {
    return this.http.delete(`${this.base}/${accountId}`, { responseType: 'text' });
  }
}
