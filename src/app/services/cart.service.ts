import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CartItem } from '../models/types';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private apiUrl = 'http://localhost:8080/api/cart';
  private cartItemsSubject = new BehaviorSubject<CartItem[]>([]);
  public cartItems$ = this.cartItemsSubject.asObservable();

  constructor(private http: HttpClient, private authService: AuthService) {
    this.authService.currentUser$.subscribe(user => {
      if (user && user.id) {
        this.loadCart(user.id);
      } else {
        this.cartItemsSubject.next([]);
      }
    });
  }

  public get currentCartValue(): CartItem[] {
    return this.cartItemsSubject.value;
  }

  loadCart(userId: number): void {
    this.http.get<CartItem[]>(`${this.apiUrl}/${userId}`).subscribe({
      next: (items) => this.cartItemsSubject.next(items),
      error: () => this.cartItemsSubject.next([])
    });
  }

  addToCart(userId: number, productId: number, quantity: number): Observable<CartItem> {
    return this.http.post<CartItem>(`${this.apiUrl}/add`, { userId, productId, quantity }).pipe(
      tap(() => this.loadCart(userId))
    );
  }

  removeFromCart(userId: number, productId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}/${productId}`).pipe(
      tap(() => this.loadCart(userId))
    );
  }

  clearCart(userId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${userId}`).pipe(
      tap(() => this.cartItemsSubject.next([]))
    );
  }
}
