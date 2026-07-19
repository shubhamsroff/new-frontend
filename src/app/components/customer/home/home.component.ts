import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../services/product.service';
import { CategoryService } from '../../../services/category.service';
import { CartService } from '../../../services/cart.service';
import { AuthService } from '../../../services/auth.service';
import { NotificationService } from '../../../services/notification.service';
import { Product, Category } from '../../../models/types';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="home-wrapper container animate-fade-in">
      <!-- Search and Category Filters -->
      <div class="storefront-controls glass-panel">
        <div class="search-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="search-icon"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input type="text" [(ngModel)]="searchQuery" (input)="onSearch()" placeholder="Search products, brands, models..." class="search-input">
        </div>
        
        <div class="category-chips">
          <button class="chip" [class.active]="selectedCategoryId === null" (click)="selectCategory(null)">
            All Products
          </button>
          @for (cat of categories; track cat.id) {
            <button class="chip" [class.active]="selectedCategoryId === cat.id" (click)="selectCategory(cat.id!)">
              {{ cat.name }}
            </button>
          }
        </div>
      </div>

      <!-- Product Showcase -->
      @if (loading) {
        <div class="loader-container">
          <div class="spinner"></div>
          <p>Loading catalog...</p>
        </div>
      } @else {
        @if (filteredProducts.length === 0) {
          <div class="empty-store glass-panel">
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="empty-icon"><circle cx="12" cy="12" r="10"></circle><line x1="8" y1="12" x2="16" y2="12"></line></svg>
            <h3>No Products Found</h3>
            <p>We couldn't find any products matching your selection. Try a different query.</p>
          </div>
        } @else {
          <div class="product-grid">
            @for (prod of filteredProducts; track prod.id) {
              <div class="glass-card product-card">
                <!-- Visual category card banner instead of empty image -->
                <div class="product-banner" [ngClass]="getBannerTheme(prod.category?.name)">
                  <span class="product-category-tag">{{ prod.category?.name }}</span>
                  <div class="banner-overlay-icon">
                    @if (prod.category?.name === 'Electronics') {
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
                    } @else if (prod.category?.name === 'Clothing') {
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20.37 4.65a2.22 2.22 0 0 0-3.32 0l-3.33 3.4a2.22 2.22 0 0 0 0 3.3l3.33 3.4a2.22 2.22 0 0 0 3.32 0l3.3-3.4a2.22 2.22 0 0 0 0-3.3z"></path><path d="M3.63 4.65a2.22 2.22 0 0 1 3.32 0l3.33 3.4a2.22 2.22 0 0 1 0 3.3l-3.33 3.4a2.22 2.22 0 0 1-3.32 0l-3.3-3.4a2.22 2.22 0 0 1 0-3.3z"></path></svg>
                    } @else if (prod.category?.name === 'Books') {
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
                    } @else {
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
                    }
                  </div>
                </div>

                <div class="product-info">
                  <h3 [routerLink]="['/product', prod.id]" class="product-name">{{ prod.name }}</h3>
                  <p class="product-desc">{{ prod.description }}</p>
                  
                  <div class="product-meta">
                    <span class="product-price">\${{ prod.price.toFixed(2) }}</span>
                    <span class="stock-badge" [class.out-of-stock]="prod.stock === 0">
                      {{ prod.stock > 0 ? prod.stock + ' in stock' : 'Out of Stock' }}
                    </span>
                  </div>

                  <div class="product-actions">
                    <button class="btn btn-secondary flex-grow" [routerLink]="['/product', prod.id]">Details</button>
                    <button class="btn btn-primary" [disabled]="prod.stock === 0" (click)="addToCart(prod)">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .home-wrapper {
      padding-top: 30px;
      padding-bottom: 60px;
    }
    .storefront-controls {
      display: flex;
      flex-direction: column;
      gap: 20px;
      padding: 20px;
      margin-bottom: 30px;
    }
    .search-box {
      position: relative;
      width: 100%;
    }
    .search-icon {
      position: absolute;
      left: 16px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-muted);
    }
    .search-input {
      width: 100%;
      padding: 14px 16px 14px 48px;
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      color: white;
      font-size: 1rem;
      transition: var(--transition);
    }
    .search-input:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: 0 0 0 4px var(--primary-glow);
    }
    .category-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .chip {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid var(--border-color);
      color: var(--text-secondary);
      padding: 8px 16px;
      border-radius: 9999px;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: var(--transition);
    }
    .chip:hover, .chip.active {
      color: white;
      background: var(--primary);
      border-color: var(--primary);
      box-shadow: 0 4px 12px var(--primary-glow);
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
    .empty-store {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 60px 20px;
      color: var(--text-secondary);
    }
    .empty-icon {
      color: var(--text-muted);
      margin-bottom: 16px;
    }
    .empty-store h3 {
      color: white;
      margin-bottom: 8px;
    }
    .product-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 24px;
    }
    .product-card {
      padding: 0;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      height: 100%;
    }
    .product-banner {
      height: 160px;
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .banner-overlay-icon {
      color: rgba(255, 255, 255, 0.25);
    }
    .product-category-tag {
      position: absolute;
      top: 14px;
      left: 14px;
      background: rgba(0, 0, 0, 0.4);
      backdrop-filter: blur(4px);
      color: white;
      font-size: 0.75rem;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 9999px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .product-info {
      padding: 20px;
      display: flex;
      flex-direction: column;
      flex-grow: 1;
    }
    .product-name {
      color: white;
      font-size: 1.15rem;
      margin-bottom: 8px;
      cursor: pointer;
      transition: var(--transition);
    }
    .product-name:hover {
      color: var(--primary);
    }
    .product-desc {
      color: var(--text-secondary);
      font-size: 0.85rem;
      margin-bottom: 16px;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      flex-grow: 1;
    }
    .product-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 18px;
    }
    .product-price {
      font-family: 'Outfit', sans-serif;
      font-size: 1.25rem;
      font-weight: 700;
      color: white;
    }
    .stock-badge {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--accent);
      background: var(--accent-glow);
      padding: 2px 8px;
      border-radius: 4px;
    }
    .stock-badge.out-of-stock {
      color: var(--danger);
      background: var(--danger-glow);
    }
    .product-actions {
      display: flex;
      gap: 10px;
    }
    .flex-grow {
      flex-grow: 1;
    }

    /* Gradients for Category Banners */
    .banner-electronics {
      background: linear-gradient(135deg, #1e1b4b 0%, #312e81 100%);
      border-bottom: 1px solid rgba(99, 102, 241, 0.2);
    }
    .banner-clothing {
      background: linear-gradient(135deg, #064e3b 0%, #065f46 100%);
      border-bottom: 1px solid rgba(16, 185, 129, 0.2);
    }
    .banner-books {
      background: linear-gradient(135deg, #581c87 0%, #6b21a8 100%);
      border-bottom: 1px solid rgba(168, 85, 247, 0.2);
    }
    .banner-default {
      background: linear-gradient(135deg, #1f2937 0%, #374151 100%);
      border-bottom: 1px solid var(--border-color);
    }
  `]
})
export class HomeComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  categories: Category[] = [];
  selectedCategoryId: number | null = null;
  searchQuery = '';
  loading = true;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private cartService: CartService,
    private authService: AuthService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories(): void {
    this.categoryService.list().subscribe({
      next: (cats) => this.categories = cats,
      error: () => this.notificationService.error('Failed to load categories')
    });
  }

  loadProducts(): void {
    this.loading = true;
    this.productService.list().subscribe({
      next: (prods) => {
        this.products = prods;
        this.applyFilters();
        this.loading = false;
      },
      error: () => {
        this.notificationService.error('Failed to load catalog products');
        this.loading = false;
      }
    });
  }

  selectCategory(id: number | null): void {
    this.selectedCategoryId = id;
    this.applyFilters();
  }

  onSearch(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let result = this.products;

    if (this.selectedCategoryId !== null) {
      result = result.filter(p => p.category?.id === this.selectedCategoryId);
    }

    if (this.searchQuery.trim() !== '') {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(q) || 
        (p.description && p.description.toLowerCase().includes(q))
      );
    }

    this.filteredProducts = result;
  }

  addToCart(product: Product): void {
    const user = this.authService.currentUserValue;
    if (!user) {
      this.notificationService.warning('Please sign in to add items to your cart.');
      return;
    }

    if (product.stock <= 0) {
      this.notificationService.error('This product is currently out of stock.');
      return;
    }

    this.cartService.addToCart(user.id!, product.id!, 1).subscribe({
      next: () => {
        this.notificationService.success(`${product.name} added to cart.`);
      },
      error: (err) => {
        const msg = err.error?.error || 'Failed to add item to cart.';
        this.notificationService.error(msg);
      }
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
