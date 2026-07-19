import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../services/cart.service';
import { AuthService } from '../../../services/auth.service';
import { NotificationService } from '../../../services/notification.service';
import { CartItem } from '../../../models/types';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="cart-wrapper container animate-fade-in">
      <h1 class="page-title">Shopping Cart</h1>

      <div class="cart-layout" *ngIf="cartItems.length > 0; else emptyCart">
        <!-- Cart Items List -->
        <div class="items-panel">
          @for (item of cartItems; track item.id) {
            <div class="glass-card cart-item">
              <div class="item-visual" [ngClass]="getBannerTheme(item.product.category?.name)">
                @if (item.product.category?.name === 'Electronics') {
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect></svg>
                } @else if (item.product.category?.name === 'Clothing') {
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20.37 4.65a2.22 2.22 0 0 0-3.32 0l-3.33 3.4a2.22 2.22 0 0 0 0 3.3l3.33 3.4z"></path></svg>
                } @else if (item.product.category?.name === 'Books') {
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path></svg>
                } @else {
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5z"></path></svg>
                }
              </div>
              
              <div class="item-info">
                <h3 [routerLink]="['/product', item.product.id]" class="item-name">{{ item.product.name }}</h3>
                <span class="item-category">{{ item.product.category?.name }}</span>
                <span class="item-unit-price">\${{ item.product.price.toFixed(2) }} each</span>
              </div>

              <div class="item-actions">
                <div class="quantity-controller">
                  <button class="qty-btn" (click)="updateQty(item, -1)" [disabled]="item.quantity <= 1">-</button>
                  <span class="qty-val">{{ item.quantity }}</span>
                  <button class="qty-btn" (click)="updateQty(item, 1)" [disabled]="item.quantity >= item.product.stock">+</button>
                </div>

                <button class="remove-btn" (click)="removeItem(item)" aria-label="Remove item">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
              </div>

              <div class="item-total">
                \${{ (item.product.price * item.quantity).toFixed(2) }}
              </div>
            </div>
          }

          <div class="cart-footer-actions">
            <button class="btn btn-secondary" (click)="clearCart()">Clear Cart</button>
            <a routerLink="/" class="btn btn-secondary">Continue Shopping</a>
          </div>
        </div>

        <!-- Summary Panel -->
        <div class="summary-panel">
          <div class="glass-card order-summary">
            <h3>Order Summary</h3>
            <hr class="divider">
            <div class="summary-row">
              <span>Items Total</span>
              <span>\${{ getSubtotal().toFixed(2) }}</span>
            </div>
            <div class="summary-row">
              <span>Shipping</span>
              <span class="free-text">FREE</span>
            </div>
            <hr class="divider">
            <div class="summary-row total-row">
              <span>Grand Total</span>
              <span>\${{ getSubtotal().toFixed(2) }}</span>
            </div>
            
            <a routerLink="/checkout" class="btn btn-primary w-100 mt-4">
              Proceed To Checkout
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </a>
          </div>
        </div>
      </div>

      <ng-template #emptyCart>
        <div class="empty-cart-view glass-panel animate-fade-in">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="empty-cart-icon"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
          <h2>Your Cart is Empty</h2>
          <p>Browse our categories and add products to start shopping.</p>
          <a routerLink="/" class="btn btn-primary mt-4">Start Shopping</a>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .cart-wrapper {
      padding-top: 30px;
      padding-bottom: 60px;
    }
    .page-title {
      font-size: 2.25rem;
      color: white;
      margin-bottom: 24px;
    }
    .cart-layout {
      display: grid;
      grid-template-columns: 1fr;
      gap: 30px;
    }
    @media (min-width: 992px) {
      .cart-layout {
        grid-template-columns: 2fr 1fr;
      }
    }
    .items-panel {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .cart-item {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 20px;
      padding: 16px;
    }
    .item-visual {
      width: 60px;
      height: 60px;
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      color: rgba(255, 255, 255, 0.4);
    }
    .item-info {
      flex-grow: 1;
      min-width: 180px;
    }
    .item-name {
      color: white;
      font-size: 1.05rem;
      text-decoration: none;
      cursor: pointer;
      margin-bottom: 2px;
    }
    .item-name:hover {
      color: var(--primary);
    }
    .item-category {
      display: block;
      font-size: 0.8rem;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .item-unit-price {
      display: block;
      font-size: 0.85rem;
      color: var(--text-secondary);
      margin-top: 2px;
    }
    .item-actions {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .quantity-controller {
      display: flex;
      align-items: center;
      border: 1px solid var(--border-color);
      border-radius: 4px;
      background: rgba(255, 255, 255, 0.02);
    }
    .qty-btn {
      background: transparent;
      border: none;
      color: white;
      width: 32px;
      height: 32px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
    }
    .qty-btn:hover:not(:disabled) {
      background: rgba(255, 255, 255, 0.05);
    }
    .qty-btn:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
    .qty-val {
      width: 36px;
      text-align: center;
      font-size: 0.9rem;
      font-weight: 600;
    }
    .remove-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      transition: var(--transition);
      display: flex;
      padding: 6px;
      border-radius: 50%;
    }
    .remove-btn:hover {
      color: var(--danger);
      background: rgba(239, 68, 68, 0.1);
    }
    .item-total {
      font-family: 'Outfit', sans-serif;
      font-weight: 700;
      font-size: 1.15rem;
      color: white;
      min-width: 80px;
      text-align: right;
    }
    .cart-footer-actions {
      display: flex;
      gap: 12px;
      margin-top: 10px;
    }
    .summary-panel {
      position: sticky;
      top: 100px;
    }
    .order-summary {
      background: var(--bg-secondary);
    }
    .order-summary h3 {
      font-size: 1.25rem;
      color: white;
      margin-bottom: 16px;
    }
    .divider {
      border: 0;
      border-top: 1px solid var(--border-color);
      margin: 16px 0;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 12px;
      font-size: 0.95rem;
      color: var(--text-secondary);
    }
    .free-text {
      color: var(--accent);
      font-weight: 600;
    }
    .total-row {
      font-size: 1.2rem;
      font-weight: 700;
      color: white;
      margin-top: 8px;
    }
    .empty-cart-view {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 80px 20px;
      color: var(--text-secondary);
    }
    .empty-cart-icon {
      color: var(--text-muted);
      margin-bottom: 24px;
    }
    .empty-cart-view h2 {
      color: white;
      margin-bottom: 10px;
    }
    .w-100 {
      width: 100%;
    }
    .mt-4 {
      margin-top: 16px;
    }

    /* Visual Banner representations */
    .banner-electronics { background: linear-gradient(135deg, #1e1b4b 0%, #312e81 100%); }
    .banner-clothing { background: linear-gradient(135deg, #064e3b 0%, #065f46 100%); }
    .banner-books { background: linear-gradient(135deg, #581c87 0%, #6b21a8 100%); }
    .banner-default { background: linear-gradient(135deg, #1f2937 0%, #374151 100%); }
  `]
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.cartService.cartItems$.subscribe(items => this.cartItems = items);
  }

  getSubtotal(): number {
    return this.cartItems.reduce((acc, curr) => acc + (curr.product.price * curr.quantity), 0);
  }

  updateQty(item: CartItem, delta: number): void {
    const newQty = item.quantity + delta;
    if (newQty < 1 || newQty > item.product.stock) return;
    
    const user = this.authService.currentUserValue;
    if (!user) return;

    this.cartService.addToCart(user.id!, item.product.id!, delta).subscribe({
      error: () => this.notificationService.error('Failed to update quantity.')
    });
  }

  removeItem(item: CartItem): void {
    const user = this.authService.currentUserValue;
    if (!user) return;

    this.cartService.removeFromCart(user.id!, item.product.id!).subscribe({
      next: () => this.notificationService.success(`${item.product.name} removed from cart.`),
      error: () => this.notificationService.error('Failed to remove item.')
    });
  }

  clearCart(): void {
    const user = this.authService.currentUserValue;
    if (!user) return;

    this.cartService.clearCart(user.id!).subscribe({
      next: () => this.notificationService.success('Cart cleared.'),
      error: () => this.notificationService.error('Failed to clear cart.')
    });
  }

  getBannerTheme(catName: string | undefined): string {
    if (!catName) return 'banner-default';
    if (catName.includes('Electronics')) return 'banner-electronics';
    if (catName.includes('Clothing')) return 'banner-clothing';
    if (catName.includes('Books')) return 'banner-books';
    return 'banner-default';
  }
}
