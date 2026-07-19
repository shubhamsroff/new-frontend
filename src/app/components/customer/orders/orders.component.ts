import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../../services/order.service';
import { AuthService } from '../../../services/auth.service';
import { NotificationService } from '../../../services/notification.service';
import { Order } from '../../../models/types';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="orders-wrapper container animate-fade-in">
      <h1 class="page-title">My Orders</h1>

      @if (loading) {
        <div class="loader-container">
          <div class="spinner"></div>
          <p>Retrieving orders...</p>
        </div>
      } @else {
        @if (orders.length === 0) {
          <div class="empty-orders-view glass-panel">
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="empty-icon"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            <h3>No Orders Found</h3>
            <p>You haven't placed any orders yet.</p>
            <a routerLink="/" class="btn btn-primary mt-4">Browse Catalog</a>
          </div>
        } @else {
          <div class="orders-list">
            @for (order of orders; track order.id) {
              <div class="glass-card order-card">
                <!-- Order Header Summary -->
                <div class="order-header" (click)="toggleOrderDetails(order.id!)">
                  <div class="header-info">
                    <span class="order-ref">Order #{{ order.id }}</span>
                    <span class="order-date">{{ order.paymentDate ? (order.paymentDate | date:'medium') : 'Placed just now' }}</span>
                  </div>
                  
                  <div class="header-badges">
                    <span class="badge" [ngClass]="getOrderStatusClass(order.orderStatus)">
                      {{ order.orderStatus }}
                    </span>
                    <span class="badge" [ngClass]="getPaymentStatusClass(order.paymentStatus)">
                      Payment: {{ order.paymentStatus }}
                    </span>
                  </div>

                  <div class="header-amount">
                    <span class="amount-val">\${{ order.amount.toFixed(2) }}</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="arrow-icon" [class.rotated]="expandedOrders[order.id!]"><polyline points="6 9 12 15 18 9"></polyline></svg>
                  </div>
                </div>

                <!-- Order Body (Collapsible Details) -->
                @if (expandedOrders[order.id!]) {
                  <div class="order-body animate-fade-in">
                    <hr class="divider">
                    
                    <div class="body-grid">
                      <!-- Shipping Address -->
                      <div class="shipping-info">
                        <h4>Shipping Details</h4>
                        <p><strong>Address:</strong> {{ order.deliveryAddress }}</p>
                        <p><strong>Contact Phone:</strong> {{ order.contactPhone }}</p>
                        <p><strong>Payment Method:</strong> {{ order.paymentMethod }}</p>
                        <p *ngIf="order.transactionId"><strong>Transaction ID:</strong> {{ order.transactionId }}</p>
                      </div>

                      <!-- Items Grid -->
                      <div class="items-info">
                        <h4>Order Items</h4>
                        <div class="items-rows">
                          @for (item of order.items; track item.id) {
                            <div class="order-item-row">
                              <span class="item-name">{{ item.productName }}</span>
                              <span class="item-qty">x {{ item.quantity }}</span>
                              <span class="item-price">\${{ (item.price * item.quantity).toFixed(2) }}</span>
                            </div>
                          }
                        </div>
                      </div>
                    </div>

                    <!-- Actions -->
                    @if (canCancel(order.orderStatus)) {
                      <hr class="divider">
                      <div class="body-actions">
                        <button class="btn btn-danger py-2 px-4" (click)="cancelOrder(order.id!)">Cancel Order</button>
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .orders-wrapper {
      padding-top: 30px;
      padding-bottom: 60px;
    }
    .page-title {
      font-size: 2.25rem;
      color: white;
      margin-bottom: 24px;
    }
    .loader-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 0;
      gap: 16px;
      color: var(--text-secondary);
    }
    .spinner {
      width: 40px;
      height: 40px;
      border: 4px solid var(--border-color);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    .empty-orders-view {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 80px 20px;
      color: var(--text-secondary);
    }
    .empty-icon {
      color: var(--text-muted);
      margin-bottom: 24px;
    }
    .empty-orders-view h3 {
      color: white;
      margin-bottom: 10px;
    }
    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .order-card {
      padding: 0;
      border-radius: var(--radius-md);
      overflow: hidden;
    }
    .order-header {
      padding: 20px;
      display: grid;
      grid-template-columns: 1fr;
      align-items: center;
      gap: 16px;
      cursor: pointer;
    }
    @media (min-width: 768px) {
      .order-header {
        grid-template-columns: 1.2fr 2fr 1fr;
      }
    }
    .header-info {
      display: flex;
      flex-direction: column;
    }
    .order-ref {
      color: white;
      font-weight: 700;
      font-size: 1.1rem;
    }
    .order-date {
      color: var(--text-muted);
      font-size: 0.8rem;
      margin-top: 2px;
    }
    .header-badges {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .header-amount {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    @media (min-width: 768px) {
      .header-amount {
        justify-content: flex-end;
        gap: 20px;
      }
    }
    .amount-val {
      font-family: 'Outfit', sans-serif;
      font-size: 1.25rem;
      font-weight: 800;
      color: white;
    }
    .arrow-icon {
      color: var(--text-secondary);
      transition: var(--transition);
    }
    .arrow-icon.rotated {
      transform: rotate(180deg);
    }
    .order-body {
      padding: 0 20px 20px 20px;
    }
    .divider {
      border: 0;
      border-top: 1px solid var(--border-color);
      margin: 0 0 20px 0;
    }
    .body-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 30px;
    }
    @media (min-width: 768px) {
      .body-grid {
        grid-template-columns: 1fr 1fr;
      }
    }
    .shipping-info h4, .items-info h4 {
      color: white;
      font-size: 1rem;
      margin-bottom: 12px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      padding-bottom: 6px;
    }
    .shipping-info p {
      font-size: 0.9rem;
      color: var(--text-secondary);
      margin-bottom: 8px;
    }
    .items-rows {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .order-item-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.9rem;
      color: var(--text-secondary);
      padding: 4px 0;
    }
    .order-item-row .item-name {
      flex-grow: 1;
      color: white;
    }
    .order-item-row .item-qty {
      width: 60px;
      text-align: center;
    }
    .order-item-row .item-price {
      width: 100px;
      text-align: right;
      font-weight: 600;
    }
    .body-actions {
      display: flex;
      justify-content: flex-end;
      margin-top: 16px;
    }
    .mt-4 { margin-top: 16px; }
  `]
})
export class OrdersComponent implements OnInit {
  orders: Order[] = [];
  loading = true;
  expandedOrders: { [key: number]: boolean } = {};

  constructor(
    private orderService: OrderService,
    private authService: AuthService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    const user = this.authService.currentUserValue;
    if (user && user.id) {
      this.loadOrders(user.id);
    }
  }

  loadOrders(userId: number): void {
    this.loading = true;
    this.orderService.getOrdersForUser(userId).subscribe({
      next: (data) => {
        // Sort descending by ID so latest orders are first
        this.orders = data.sort((a, b) => (b.id || 0) - (a.id || 0));
        this.loading = false;
      },
      error: () => {
        this.notificationService.error('Failed to load order history.');
        this.loading = false;
      }
    });
  }

  toggleOrderDetails(orderId: number): void {
    this.expandedOrders[orderId] = !this.expandedOrders[orderId];
  }

  canCancel(status: string): boolean {
    return status === 'PENDING' || status === 'CONFIRMED';
  }

  cancelOrder(orderId: number): void {
    if (confirm('Are you sure you want to cancel this order?')) {
      this.orderService.updateOrderStatus(orderId, 'CANCELLED').subscribe({
        next: () => {
          this.notificationService.success('Order cancelled successfully.');
          const user = this.authService.currentUserValue;
          if (user && user.id) this.loadOrders(user.id);
        },
        error: () => this.notificationService.error('Failed to cancel order.')
      });
    }
  }

  getOrderStatusClass(status: string): string {
    switch (status) {
      case 'PENDING': return 'badge-pending';
      case 'CONFIRMED': return 'badge-success';
      case 'SHIPPED': return 'badge-info';
      case 'DELIVERED': return 'badge-success';
      case 'CANCELLED': return 'badge-danger';
      default: return 'badge-info';
    }
  }

  getPaymentStatusClass(status: string): string {
    return status === 'COMPLETED' ? 'badge-success' : 'badge-pending';
  }
}
