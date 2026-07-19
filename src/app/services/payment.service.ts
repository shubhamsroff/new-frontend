import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order } from '../models/types';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private apiUrl = 'http://localhost:8080/api/payments';

  constructor(private http: HttpClient) {}

  processPayment(orderId: number, paymentMethod: string, accountDetails: string): Observable<Order> {
    return this.http.post<Order>(`${this.apiUrl}/process`, {
      orderId,
      paymentMethod,
      accountDetails
    });
  }
}
