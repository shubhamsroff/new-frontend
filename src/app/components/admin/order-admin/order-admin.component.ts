import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../../services/order.service';
import { NotificationService } from '../../../services/notification.service';
import { Order } from '../../../models/types';

@Component({
  selector: 'app-order-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="order-admin-wrapper container animate-fade-in">
      <h1 class="page-title">Manage Customer Orders</h1>

      @if (loading) {
        <div class="loader-container">
          <div class="spinner"></div>
          <p>Retrieving transaction database...</p>
        </div>
      } @else {
        @if (orders.length === 0) {
          <div class="empty-orders-view glass-panel">
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="empty-icon"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line></svg>
            <h3>No Customer Orders Placed</h3>
            <p>Once clients checkout, their orders will appear here for processing.</p>
          </div>
        } @else {
          <div class="orders-list">
            @for (order of orders; track order.id) {
              <div class="glass-card order-card">
                
                <!-- Header Summary -->
                <div class="order-header" (click)="toggleOrder(order.id!)">
                  <div class="header-info">
                    <span class="order-ref">Order #{{ order.id }}</span>
                    <span class="order-user">Customer ID: #{{ order.userId }}</span>
                    <span class="order-date">{{ order.paymentDate ? (order.paymentDate | date:'medium') : 'Placed just now' }}</span>
                  </div>

                  <div class="header-status-controls" (click)="$event.stopPropagation()">
                    <!-- Order Status Selector -->
                    <div class="control-box">
                      <label class="control-lbl">Order Status</label>
                      <select [ngModel]="order.orderStatus" (ngModelChange)="onOrderStatusChange(order.id!, $event)" class="status-select" [ngClass]="getOrderStatusClass(order.orderStatus)">
                        <option value="PENDING">PENDING</option>
                        <option value="CONFIRMED">CONFIRMED</option>
                        <option value="SHIPPED">SHIPPED</option>
                        <option value="DELIVERED">DELIVERED</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </div>

                    <!-- Payment Status Selector -->
                    <div class="control-box">
                      <label class="control-lbl">Payment Status</label>
                      <select [ngModel]="order.paymentStatus" (ngModelChange)="onPaymentStatusChange(order.id!, $event)" class="status-select" [ngClass]="getPaymentStatusClass(order.paymentStatus)">
                        <option value="PENDING">PENDING</option>
                        <option value="COMPLETED">COMPLETED</option>
                      </select>
                    </div>
                  </div>

                  <div class="header-amount">
                    <span class="amount-val">\${{ order.amount.toFixed(2) }}</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="arrow-icon" [class.rotated]="expandedOrders[order.id!]"><polyline points="6 9 12 15 18 9"></polyline></svg>
                  </div>
                </div>

                <!-- collapsible content -->
                @if (expandedOrders[order.id!]) {
                  <div class="order-body animate-fade-in">
                    <hr class="divider">

                    <div class="body-grid">
                      <!-- Customer address info -->
                      <div class="shipping-info">
                        <h4>Delivery Address Details</h4>
                        <p><strong>Address:</strong> {{ order.deliveryAddress }}</p>
                        <p><strong>Contact Phone:</strong> {{ order.contactPhone }}</p>
                        <p><strong>Method Selected:</strong> {{ order.paymentMethod }}</p>
                        <p *ngIf="order.transactionId"><strong>Transaction Ref:</strong> {{ order.transactionId }}</p>
                      </div>

                      <!-- Items table -->
                      <div class="items-info">
                        <h4>Purchased Products</h4>
                        <div class="items-rows">
                          @for (item of order.items; track item.id) {
                            <div class="order-item-row">
                              <span class="item-name">{{ item.productName }} (ID: #{{ item.productId }})</span>
                              <span class="item-qty">x {{ item.quantity }}</span>
                              <span class="item-price">\${{ (item.price * item.quantity).toFixed(2) }}</span>
                            </div>
                          }
                        </div>
                      </div>
                    </div>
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
    .order-admin-wrapper {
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
    @media (min-width: 992px) {
      .order-header {
        grid-template-columns: 1fr 1.8fr 0.8fr;
      }
    }
    .header-info {
      display: flex;
      flex-direction: column;
    }
    .order-ref {
      color: white;
      font-weight: 700;
      font-size: 1.15rem;
    }
    .order-user {
      color: var(--primary);
      font-size: 0.85rem;
      font-weight: 600;
      margin-top: 2px;
    }
    .order-date {
      color: var(--text-muted);
      font-size: 0.75rem;
      margin-top: 2px;
    }
    .header-status-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
    }
    .control-box {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex-grow: 1;
      min-width: 140px;
    }
    .control-lbl {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      color: var(--text-muted);
      letter-spacing: 0.05em;
    }
    .status-select {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--border-color);
      border-radius: 4px;
      color: white;
      padding: 8px 12px;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      outline: none;
      transition: var(--transition);
      width: 100%;
    }
    .status-select:focus {
      border-color: var(--primary);
    }
    .header-amount {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    @media (min-width: 992px) {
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

    /* Option coloring classes for selectors */
    .status-select option {
      background: var(--bg-secondary);
      color: white;
    }
    .select-pending { border-color: rgba(245, 158, 11, 0.4); color: var(--warning); }
    .select-confirmed { border-color: rgba(16, 185, 129, 0.4); color: var(--accent); }
    .select-shipped { border-color: rgba(99, 102, 241, 0.4); color: var(--primary); }
    .select-delivered { border-color: rgba(16, 185, 129, 0.4); color: var(--accent); }
    .select-cancelled { border-color: rgba(239, 68, 68, 0.4); color: var(--danger); }
  `]
})
export class OrderAdminComponent implements OnInit {
  orders: Order[] = [];
  loading = true;
  expandedOrders: { [key: number]: boolean } = {};

  constructor(
    private orderService: OrderService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.orderService.getAllOrders().subscribe({
      next: (data) => {
        // Sort descending so latest transactions appear first
        this.orders = data.sort((a, b) => (b.id || 0) - (a.id || 0));
        this.loading = false;
      },
      error: () => {
        this.notificationService.error('Failed to load transaction order list.');
        this.loading = false;
      }
    });
  }

  toggleOrder(orderId: number): void {
    this.expandedOrders[orderId] = !this.expandedOrders[orderId];
  }

  onOrderStatusChange(orderId: number, newStatus: string): void {
    this.orderService.updateOrderStatus(orderId, newStatus).subscribe({
      next: () => {
        this.notificationService.success(`Order #${orderId} status set to ${newStatus}.`);
        this.loadOrders();
      },
      error: () => this.notificationService.error('Failed to update order status.')
    });
  }

  onPaymentStatusChange(orderId: number, newStatus: string): void {
    this.orderService.updatePaymentStatus(orderId, newStatus).subscribe({
      next: () => {
        this.notificationService.success(`Order #${orderId} payment status set to ${newStatus}.`);
        this.loadOrders();
      },
      error: () => this.notificationService.error('Failed to update payment status.')
    });
  }

  getOrderStatusClass(status: string): string {
    switch (status) {
      case 'PENDING': return 'select-pending';
      case 'CONFIRMED': return 'select-confirmed';
      case 'SHIPPED': return 'select-shipped';
      case 'DELIVERED': return 'select-delivered';
      case 'CANCELLED': return 'select-cancelled';
      default: return '';
    }
  }

  getPaymentStatusClass(status: string): string {
    return status === 'COMPLETED' ? 'select-confirmed' : 'select-pending';
  }
}
