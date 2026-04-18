import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import { TransferRequest, TransferResponse } from '../app/core/models/account.model';

@Injectable({ providedIn: 'root' })
export class TransfersApiService {

  private readonly base = `${environment.apiUrl}/transfers`;

  constructor(private http: HttpClient) {}

  /** POST /transfers — User only */
  createTransfer(request: TransferRequest): Observable<TransferResponse> {
    return this.http.post<TransferResponse>(this.base, request);
  }

  getTransfer(transferId: number): Observable<TransferResponse> {
    return this.http.get<TransferResponse>(`${this.base}/${transferId}`);
  }

  /** GET /transfers/my-transfers — Admin and User Both */
  getMyTransfer(): Observable<TransferResponse[]> {
    return this.http.get<TransferResponse[]>(`${this.base}/my-transfers`);
  }
}
