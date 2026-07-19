import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../../services/product.service';
import { CartService } from '../../../services/cart.service';
import { AuthService } from '../../../services/auth.service';
import { NotificationService } from '../../../services/notification.service';
import { Product } from '../../../models/types';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="details-wrapper container animate-fade-in" *ngIf="product">
      <div class="back-link">
        <a routerLink="/">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          Back to Browse
        </a>
      </div>

      <div class="details-grid">
        <!-- Visual Category Banner representation for product page -->
        <div class="visual-gallery glass-panel" [ngClass]="getBannerTheme(product.category?.name)">
          <div class="gallery-icon">
            @if (product.category?.name === 'Electronics') {
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
            } @else if (product.category?.name === 'Clothing') {
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M20.37 4.65a2.22 2.22 0 0 0-3.32 0l-3.33 3.4a2.22 2.22 0 0 0 0 3.3l3.33 3.4a2.22 2.22 0 0 0 3.32 0l3.3-3.4a2.22 2.22 0 0 0 0-3.3z"></path><path d="M3.63 4.65a2.22 2.22 0 0 1 3.32 0l3.33 3.4a2.22 2.22 0 0 1 0 3.3l-3.33 3.4a2.22 2.22 0 0 1-3.32 0l-3.3-3.4a2.22 2.22 0 0 1 0-3.3z"></path></svg>
            } @else if (product.category?.name === 'Books') {
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
            } @else {
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
            }
          </div>
          <span class="gallery-category-tag">{{ product.category?.name }}</span>
        </div>

        <!-- Details Info Form -->
        <div class="info-panel">
          <h1 class="details-name">{{ product.name }}</h1>
          <div class="category-tag">{{ product.category?.name }}</div>
          
          <div class="price-container">
            <span class="price-lbl">Price</span>
            <span class="price-val">\${{ product.price.toFixed(2) }}</span>
          </div>

          <div class="desc-container">
            <h3>Description</h3>
            <p>{{ product.description || 'No description available for this product.' }}</p>
          </div>

          <div class="stock-container">
            <span class="stock-lbl">Availability:</span>
            <span class="stock-val" [class.out-of-stock]="product.stock === 0">
              @if (product.stock > 0) {
                {{ product.stock }} items available in stock
              } @else {
                Out of Stock
              }
            </span>
          </div>

          <hr class="divider">

          <div class="cart-action-panel" *ngIf="product.stock > 0">
            <div class="quantity-selector">
              <button class="qty-btn" (click)="adjustQty(-1)" [disabled]="quantity <= 1">-</button>
              <input type="number" [(ngModel)]="quantity" (change)="validateQty()" class="qty-input">
              <button class="qty-btn" (click)="adjustQty(1)" [disabled]="quantity >= product.stock">+</button>
            </div>
            
            <button class="btn btn-primary cart-add-btn" (click)="addToCart()">
              Add To Cart
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .details-wrapper {
      padding-top: 30px;
      padding-bottom: 60px;
    }
    .back-link {
      margin-bottom: 24px;
    }
    .back-link a {
      color: var(--text-secondary);
      text-decoration: none;
      font-size: 0.95rem;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: var(--transition);
    }
    .back-link a:hover {
      color: white;
    }
    .details-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 40px;
    }
    @media (min-width: 768px) {
      .details-grid {
        grid-template-columns: 1fr 1.2fr;
      }
    }
    .visual-gallery {
      height: 350px;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      border-radius: var(--radius-lg);
    }
    .gallery-icon {
      color: rgba(255, 255, 255, 0.15);
    }
    .gallery-category-tag {
      position: absolute;
      bottom: 20px;
      left: 20px;
      background: rgba(0, 0, 0, 0.4);
      backdrop-filter: blur(4px);
      color: white;
      font-size: 0.8rem;
      font-weight: 600;
      padding: 6px 14px;
      border-radius: 9999px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .info-panel {
      display: flex;
      flex-direction: column;
    }
    .details-name {
      font-size: 2.5rem;
      color: white;
      line-height: 1.2;
      margin-bottom: 10px;
    }
    .category-tag {
      background: rgba(99, 102, 241, 0.1);
      border: 1px solid rgba(99, 102, 241, 0.2);
      color: var(--primary);
      font-size: 0.85rem;
      font-weight: 600;
      padding: 4px 12px;
      border-radius: 9999px;
      align-self: flex-start;
      margin-bottom: 24px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .price-container {
      display: flex;
      flex-direction: column;
      margin-bottom: 24px;
    }
    .price-lbl {
      color: var(--text-secondary);
      font-size: 0.875rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 4px;
    }
    .price-val {
      font-family: 'Outfit', sans-serif;
      font-size: 2.25rem;
      font-weight: 800;
      color: white;
    }
    .desc-container {
      margin-bottom: 24px;
    }
    .desc-container h3 {
      font-size: 1.1rem;
      color: white;
      margin-bottom: 8px;
    }
    .desc-container p {
      color: var(--text-secondary);
      font-size: 0.95rem;
      line-height: 1.6;
    }
    .stock-container {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 24px;
    }
    .stock-lbl {
      color: var(--text-secondary);
      font-size: 0.9rem;
    }
    .stock-val {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--accent);
    }
    .stock-val.out-of-stock {
      color: var(--danger);
    }
    .divider {
      border: 0;
      border-top: 1px solid var(--border-color);
      margin: 24px 0;
    }
    .cart-action-panel {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      align-items: center;
    }
    .quantity-selector {
      display: flex;
      align-items: center;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      overflow: hidden;
      background: rgba(255, 255, 255, 0.02);
    }
    .qty-btn {
      background: transparent;
      border: none;
      color: white;
      font-size: 1.2rem;
      width: 44px;
      height: 44px;
      cursor: pointer;
      transition: var(--transition);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .qty-btn:hover:not(:disabled) {
      background: rgba(255, 255, 255, 0.05);
    }
    .qty-btn:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
    .qty-input {
      width: 50px;
      height: 44px;
      border: none;
      background: transparent;
      color: white;
      text-align: center;
      font-size: 1rem;
      font-weight: 600;
      outline: none;
      -moz-appearance: textfield;
    }
    .qty-input::-webkit-outer-spin-button,
    .qty-input::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }
    .cart-add-btn {
      flex-grow: 1;
      height: 44px;
    }

    /* Banner background themes */
    .banner-electronics {
      background: linear-gradient(135deg, #1e1b4b 0%, #312e81 100%);
    }
    .banner-clothing {
      background: linear-gradient(135deg, #064e3b 0%, #065f46 100%);
    }
    .banner-books {
      background: linear-gradient(135deg, #581c87 0%, #6b21a8 100%);
    }
    .banner-default {
      background: linear-gradient(135deg, #1f2937 0%, #374151 100%);
    }
  `]
})
export class ProductDetailsComponent implements OnInit {
  product: Product | null = null;
  quantity = 1;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.productService.get(id).subscribe({
        next: (p) => {
          this.product = p;
          this.validateQty();
        },
        error: () => {
          this.notificationService.error('Product not found.');
          this.router.navigate(['/']);
        }
      });
    } else {
      this.router.navigate(['/']);
    }
  }

  adjustQty(val: number): void {
    this.quantity += val;
    this.validateQty();
  }

  validateQty(): void {
    if (!this.product) return;
    if (this.quantity < 1) this.quantity = 1;
    if (this.quantity > this.product.stock) this.quantity = this.product.stock;
  }

  addToCart(): void {
    const user = this.authService.currentUserValue;
    if (!user) {
      this.notificationService.warning('Please sign in to add items to your cart.');
      return;
    }

    if (!this.product) return;

    this.cartService.addToCart(user.id!, this.product.id!, this.quantity).subscribe({
      next: () => {
        this.notificationService.success(`${this.quantity} x ${this.product?.name} added to cart.`);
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
