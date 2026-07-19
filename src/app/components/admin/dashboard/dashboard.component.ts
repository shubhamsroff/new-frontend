import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../services/product.service';
import { CategoryService } from '../../../services/category.service';
import { UserService } from '../../../services/user.service';
import { OrderService } from '../../../services/order.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="admin-dashboard-wrapper container animate-fade-in">
      <h1 class="page-title">Admin Dashboard</h1>

      @if (loading) {
        <div class="loader-container">
          <div class="spinner"></div>
          <p>Analyzing e-commerce metrics...</p>
        </div>
      } @else {
        <!-- Stats Summary Grid -->
        <div class="stats-grid">
          <div class="glass-card stat-card">
            <span class="stat-lbl">Total Earnings</span>
            <span class="stat-val text-accent">\${{ totalEarnings.toFixed(2) }}</span>
            <span class="stat-note">From confirmed online & COD orders</span>
          </div>

          <div class="glass-card stat-card" routerLink="/admin/orders">
            <span class="stat-lbl">Placed Orders</span>
            <span class="stat-val">{{ totalOrders }}</span>
            <span class="stat-note">Click to manage statuses</span>
          </div>

          <div class="glass-card stat-card" routerLink="/admin/products">
            <span class="stat-lbl">Catalog Products</span>
            <span class="stat-val">{{ totalProducts }}</span>
            <span class="stat-note">Click to edit inventory</span>
          </div>

          <div class="glass-card stat-card" routerLink="/admin/customers">
            <span class="stat-lbl">Registered Customers</span>
            <span class="stat-val">{{ totalCustomers }}</span>
            <span class="stat-note">Active accounts</span>
          </div>
        </div>

        <!-- Quick Administration Shortcuts -->
        <div class="dashboard-shortcuts glass-panel mt-4">
          <h3>Quick Links</h3>
          <div class="shortcuts-grid">
            <a routerLink="/admin/products" class="shortcut-btn glass-panel">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              Manage Catalog Products
            </a>
            <a routerLink="/admin/categories" class="shortcut-btn glass-panel">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
              Manage Categories
            </a>
            <a routerLink="/admin/orders" class="shortcut-btn glass-panel">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
              Process Customer Orders
            </a>
            <a routerLink="/admin/customers" class="shortcut-btn glass-panel">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
              Manage Registered Users
            </a>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-dashboard-wrapper {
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
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 20px;
    }
    .stat-card {
      display: flex;
      flex-direction: column;
      cursor: pointer;
      text-decoration: none;
    }
    .stat-lbl {
      color: var(--text-secondary);
      font-size: 0.85rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 8px;
    }
    .stat-val {
      font-family: 'Outfit', sans-serif;
      font-size: 2.5rem;
      font-weight: 800;
      color: white;
      line-height: 1;
      margin-bottom: 8px;
    }
    .stat-val.text-accent {
      color: var(--accent);
    }
    .stat-note {
      color: var(--text-muted);
      font-size: 0.75rem;
    }
    .dashboard-shortcuts {
      padding: 24px;
    }
    .dashboard-shortcuts h3 {
      font-size: 1.25rem;
      color: white;
      margin-bottom: 16px;
    }
    .shortcuts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
    }
    .shortcut-btn {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
      color: var(--text-secondary);
      font-size: 0.95rem;
      font-weight: 600;
      text-decoration: none;
      cursor: pointer;
      transition: var(--transition);
      background: rgba(255, 255, 255, 0.01);
    }
    .shortcut-btn:hover {
      border-color: var(--primary);
      background: rgba(99, 102, 241, 0.05);
      color: white;
      transform: translateY(-2px);
    }
    .mt-4 { margin-top: 24px; }
  `]
})
export class AdminDashboardComponent implements OnInit {
  loading = true;
  totalProducts = 0;
  totalCategories = 0;
  totalCustomers = 0;
  totalOrders = 0;
  totalEarnings = 0;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private userService: UserService,
    private orderService: OrderService
  ) {}

  ngOnInit(): void {
    forkJoin({
      products: this.productService.list(),
      categories: this.categoryService.list(),
      customers: this.userService.getCustomers(),
      orders: this.orderService.getAllOrders()
    }).subscribe({
      next: (res) => {
        this.totalProducts = res.products.length;
        this.totalCategories = res.categories.length;
        this.totalCustomers = res.customers.length;
        this.totalOrders = res.orders.length;
        
        // Sum earnings for active order states
        this.totalEarnings = res.orders
          .filter(o => o.orderStatus === 'CONFIRMED' || o.orderStatus === 'SHIPPED' || o.orderStatus === 'DELIVERED')
          .reduce((sum, curr) => sum + curr.amount, 0);

        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}
