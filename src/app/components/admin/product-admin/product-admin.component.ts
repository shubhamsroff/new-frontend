import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ProductService } from '../../../services/product.service';
import { CategoryService } from '../../../services/category.service';
import { NotificationService } from '../../../services/notification.service';
import { Product, Category } from '../../../models/types';

@Component({
  selector: 'app-product-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="product-admin-wrapper container animate-fade-in">
      <div class="page-header">
        <h1 class="page-title">Manage Products</h1>
        <button class="btn btn-primary" (click)="toggleForm()">
          {{ showForm ? 'Back to Inventory' : 'Add New Product' }}
        </button>
      </div>

      @if (showForm) {
        <!-- Product Creation / Editing Form Panel -->
        <div class="glass-card form-card animate-fade-in">
          <h2>{{ isEditMode ? 'Modify Product Info' : 'Register New Product' }}</h2>
          <hr class="divider">
          
          <form [formGroup]="productForm" (ngSubmit)="onSubmit()">
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label" for="prodName">Product Title</label>
                <input type="text" id="prodName" formControlName="name" class="form-input" placeholder="e.g. Sony WH-1000XM5">
                <span class="error-msg" *ngIf="isFieldInvalid('name')">Product title is required</span>
              </div>

              <div class="form-group">
                <label class="form-label" for="prodCategory">Category</label>
                <select id="prodCategory" formControlName="categoryId" class="form-input">
                  <option value="">Select Category</option>
                  @for (cat of categories; track cat.id) {
                    <option [value]="cat.id">{{ cat.name }}</option>
                  }
                </select>
                <span class="error-msg" *ngIf="isFieldInvalid('categoryId')">Please select a category</span>
              </div>
            </div>

            <div class="form-grid mt-3">
              <div class="form-group">
                <label class="form-label" for="prodPrice">Price ($)</label>
                <input type="number" step="0.01" id="prodPrice" formControlName="price" class="form-input" placeholder="99.99">
                <span class="error-msg" *ngIf="isFieldInvalid('price')">Please enter a valid price (greater than 0)</span>
              </div>

              <div class="form-group">
                <label class="form-label" for="prodStock">Stock Available</label>
                <input type="number" id="prodStock" formControlName="stock" class="form-input" placeholder="50">
                <span class="error-msg" *ngIf="isFieldInvalid('stock')">Please enter a valid stock amount (0 or more)</span>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="prodDesc">Product Description</label>
              <textarea id="prodDesc" formControlName="description" rows="4" class="form-input" placeholder="Enter specifications, highlights, warranty details..."></textarea>
            </div>

            <div class="form-actions mt-4">
              <button type="submit" class="btn btn-accent">{{ isEditMode ? 'Update Product' : 'Add Product' }}</button>
              <button type="button" class="btn btn-secondary" (click)="toggleForm()">Cancel</button>
            </div>
          </form>
        </div>
      } @else {
        <!-- Product Inventory Table -->
        <div class="table-container animate-fade-in">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th style="width: 140px; text-align: right;">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (prod of products; track prod.id) {
                <tr>
                  <td>#{{ prod.id }}</td>
                  <td><strong class="prod-title">{{ prod.name }}</strong></td>
                  <td><span class="cat-lbl">{{ prod.category?.name || 'N/A' }}</span></td>
                  <td>\${{ prod.price.toFixed(2) }}</td>
                  <td>
                    <span class="stock-cell" [class.out]="prod.stock === 0">
                      {{ prod.stock }} units
                    </span>
                  </td>
                  <td style="text-align: right;">
                    <div class="table-actions">
                      <button class="action-btn edit-btn" (click)="editProduct(prod)" aria-label="Edit product">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z"></path></svg>
                      </button>
                      <button class="action-btn delete-btn" (click)="deleteProduct(prod.id!)" aria-label="Delete product">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [`
    .product-admin-wrapper {
      padding-top: 30px;
      padding-bottom: 60px;
    }
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }
    .page-title {
      font-size: 2.25rem;
      color: white;
    }
    .divider {
      border: 0;
      border-top: 1px solid var(--border-color);
      margin: 16px 0 24px 0;
    }
    .form-card {
      background: var(--bg-secondary);
    }
    .form-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 16px;
    }
    @media (min-width: 768px) {
      .form-grid {
        grid-template-columns: 1fr 1fr;
      }
    }
    .error-msg {
      color: var(--danger);
      font-size: 0.8rem;
      margin-top: 6px;
      display: block;
    }
    .form-actions {
      display: flex;
      gap: 12px;
    }
    .table-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }
    .action-btn {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      padding: 6px;
      border-radius: 4px;
      cursor: pointer;
      transition: var(--transition);
      display: inline-flex;
    }
    .edit-btn:hover {
      color: var(--primary);
      background: var(--primary-glow);
    }
    .delete-btn:hover {
      color: var(--danger);
      background: var(--danger-glow);
    }
    .prod-title {
      color: white;
    }
    .cat-lbl {
      color: var(--text-secondary);
      font-weight: 500;
    }
    .stock-cell {
      color: var(--accent);
      font-weight: 600;
    }
    .stock-cell.out {
      color: var(--danger);
    }
    .mt-3 { margin-top: 12px; }
    .mt-4 { margin-top: 24px; }
  `]
})
export class ProductAdminComponent implements OnInit {
  products: Product[] = [];
  categories: Category[] = [];
  productForm!: FormGroup;
  showForm = false;
  isEditMode = false;
  editingProductId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private categoryService: CategoryService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
    this.initForm();
  }

  initForm(): void {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      price: [0, [Validators.required, Validators.min(0.01)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      categoryId: ['', Validators.required]
    });
  }

  loadProducts(): void {
    this.productService.list().subscribe({
      next: (data) => this.products = data,
      error: () => this.notificationService.error('Failed to load products.')
    });
  }

  loadCategories(): void {
    this.categoryService.list().subscribe({
      next: (data) => this.categories = data
    });
  }

  toggleForm(): void {
    this.showForm = !this.showForm;
    if (!this.showForm) {
      this.resetForm();
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.productForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  editProduct(prod: Product): void {
    this.isEditMode = true;
    this.editingProductId = prod.id!;
    this.showForm = true;
    this.productForm.patchValue({
      name: prod.name,
      description: prod.description,
      price: prod.price,
      stock: prod.stock,
      categoryId: prod.category?.id || ''
    });
  }

  resetForm(): void {
    this.isEditMode = false;
    this.editingProductId = null;
    this.productForm.reset({
      name: '',
      description: '',
      price: 0,
      stock: 0,
      categoryId: ''
    });
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    const { name, description, price, stock, categoryId } = this.productForm.value;
    const selectedCat = this.categories.find(c => c.id === Number(categoryId));

    const payload: Product = {
      name,
      description,
      price,
      stock,
      category: selectedCat
    };

    if (this.isEditMode && this.editingProductId !== null) {
      this.productService.update(this.editingProductId, payload).subscribe({
        next: () => {
          this.notificationService.success('Product updated successfully.');
          this.loadProducts();
          this.toggleForm();
        },
        error: () => this.notificationService.error('Failed to update product details.')
      });
    } else {
      this.productService.create(payload).subscribe({
        next: () => {
          this.notificationService.success('Product registered successfully.');
          this.loadProducts();
          this.toggleForm();
        },
        error: () => this.notificationService.error('Failed to register product.')
      });
    }
  }

  deleteProduct(id: number): void {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.delete(id).subscribe({
        next: () => {
          this.notificationService.success('Product deleted from inventory.');
          this.loadProducts();
        },
        error: () => this.notificationService.error('Failed to delete product.')
      });
    }
  }
}
