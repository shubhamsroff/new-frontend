import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';
import { CartService } from '../../../services/cart.service';
import { User } from '../../../models/types';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="header-container glass-panel">
      <div class="nav-wrapper container">
        <a routerLink="/" class="logo">
          <span>SmartBazar</span>
        </a>
        
        <nav class="nav-links">
          @if (isAdmin()) {
            <!-- Admin Navigation -->
            <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Dashboard</a>
            <a routerLink="/admin/products" routerLinkActive="active">Products</a>
            <a routerLink="/admin/categories" routerLinkActive="active">Categories</a>
            <a routerLink="/admin/orders" routerLinkActive="active">Orders</a>
            <a routerLink="/admin/customers" routerLinkActive="active">Customers</a>
          } @else {
            <!-- Customer Navigation -->
            <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Browse</a>
            <a routerLink="/orders" routerLinkActive="active" *ngIf="isLoggedIn()">My Orders</a>
          }
        </nav>

        <div class="nav-actions">
          @if (isLoggedIn()) {
            @if (!isAdmin()) {
              <!-- Cart Badge -->
              <a routerLink="/cart" class="cart-btn" aria-label="View shopping cart">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                <span class="cart-badge" *ngIf="(cartCount$ | async) as count">{{ count }}</span>
              </a>
            }
            
            <!-- User Dropdown Menu -->
            <div class="user-menu">
              <span class="username" (click)="toggleDropdown()">
                {{ currentUser?.name }}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
              </span>
              
              <div class="dropdown-menu glass-panel" [ngClass]="{'show': dropdownOpen}">
                <a routerLink="/profile" (click)="dropdownOpen = false">My Profile</a>
                <hr class="divider">
                <button (click)="logout()" class="logout-btn">
                  Logout
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
                </button>
              </div>
            </div>
          } @else {
            <a routerLink="/login" class="btn btn-secondary py-2">Sign In</a>
            <a routerLink="/register" class="btn btn-primary py-2">Register</a>
          }
        </div>
      </div>
    </header>
  `,
  styles: [`
    .header-container {
      position: sticky;
      top: 0;
      z-index: 100;
      border-radius: 0;
      border-top: none;
      border-left: none;
      border-right: none;
      background: rgba(10, 10, 15, 0.8);
    }
    .nav-wrapper {
      height: 70px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .logo {
      font-family: 'Outfit', sans-serif;
      font-size: 1.5rem;
      font-weight: 800;
      color: white;
      text-decoration: none;
      background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .nav-links {
      display: flex;
      gap: 28px;
    }
    .nav-links a {
      color: var(--text-secondary);
      text-decoration: none;
      font-size: 0.95rem;
      font-weight: 500;
      transition: var(--transition);
      padding: 8px 0;
      position: relative;
    }
    .nav-links a:hover, .nav-links a.active {
      color: white;
    }
    .nav-links a.active::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 2px;
      background: var(--primary);
      border-radius: 2px;
    }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 20px;
    }
    .cart-btn {
      color: var(--text-secondary);
      position: relative;
      display: flex;
      padding: 6px;
      border-radius: 50%;
      transition: var(--transition);
    }
    .cart-btn:hover {
      color: white;
      background: rgba(255, 255, 255, 0.05);
    }
    .cart-badge {
      position: absolute;
      top: -2px;
      right: -2px;
      background: var(--primary);
      color: white;
      font-size: 0.7rem;
      font-weight: 700;
      border-radius: 50%;
      width: 18px;
      height: 18px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 10px rgba(99, 102, 241, 0.6);
    }
    .user-menu {
      position: relative;
    }
    .username {
      color: var(--text-primary);
      font-weight: 600;
      font-size: 0.95rem;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 12px;
      border-radius: var(--radius-sm);
      transition: var(--transition);
    }
    .username:hover {
      background: rgba(255, 255, 255, 0.05);
    }
    .dropdown-menu {
      position: absolute;
      top: 120%;
      right: 0;
      min-width: 180px;
      padding: 8px;
      display: none;
      flex-direction: column;
      background: var(--bg-secondary);
    }
    .dropdown-menu.show {
      display: flex;
    }
    .dropdown-menu a {
      color: var(--text-secondary);
      text-decoration: none;
      padding: 8px 12px;
      font-size: 0.9rem;
      border-radius: var(--radius-sm);
      transition: var(--transition);
    }
    .dropdown-menu a:hover {
      color: white;
      background: rgba(255, 255, 255, 0.05);
    }
    .divider {
      border: 0;
      border-top: 1px solid var(--border-color);
      margin: 6px 0;
    }
    .logout-btn {
      background: transparent;
      border: none;
      color: var(--danger);
      text-align: left;
      padding: 8px 12px;
      font-size: 0.9rem;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      border-radius: var(--radius-sm);
      transition: var(--transition);
    }
    .logout-btn:hover {
      background: rgba(239, 68, 68, 0.1);
    }
  `]
})
export class HeaderComponent {
  currentUser: User | null = null;
  cartCount$: Observable<number>;
  dropdownOpen = false;

  constructor(
    private authService: AuthService,
    private cartService: CartService,
    private router: Router
  ) {
    this.authService.currentUser$.subscribe(u => this.currentUser = u);
    
    // Accumulate total items quantity in cart
    this.cartCount$ = this.cartService.cartItems$.pipe(
      map(items => items.reduce((acc, curr) => acc + curr.quantity, 0))
    );
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  toggleDropdown(): void {
    this.dropdownOpen = !this.dropdownOpen;
  }

  logout(): void {
    this.dropdownOpen = false;
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
