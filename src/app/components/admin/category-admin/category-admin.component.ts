import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../../services/category.service';
import { NotificationService } from '../../../services/notification.service';
import { Category } from '../../../models/types';

@Component({
  selector: 'app-category-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="category-admin-wrapper container animate-fade-in">
      <h1 class="page-title">Manage Categories</h1>

      <div class="category-grid-layout">
        <!-- List Panel -->
        <div class="list-section">
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Category ID</th>
                  <th>Category Name</th>
                  <th style="width: 140px; text-align: right;">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (cat of categories; track cat.id) {
                  <tr>
                    <td>#{{ cat.id }}</td>
                    <td>{{ cat.name }}</td>
                    <td style="text-align: right;">
                      <div class="table-actions">
                        <button class="action-btn edit-btn" (click)="editCategory(cat)" aria-label="Edit category">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z"></path></svg>
                        </button>
                        <button class="action-btn delete-btn" (click)="deleteCategory(cat.id!)" aria-label="Delete category">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <!-- Form Section -->
        <div class="form-section">
          <div class="glass-card">
            <h3>{{ isEditMode ? 'Edit Category' : 'Create Category' }}</h3>
            <hr class="divider">
            
            <form (ngSubmit)="saveCategory()">
              <div class="form-group">
                <label class="form-label" for="catName">Category Name</label>
                <input type="text" id="catName" [(ngModel)]="categoryName" name="categoryName" required class="form-input" placeholder="e.g. Health & Wellness">
              </div>

              <div class="form-buttons mt-4">
                <button type="submit" class="btn btn-accent flex-grow">{{ isEditMode ? 'Update' : 'Create' }}</button>
                <button type="button" class="btn btn-secondary" *ngIf="isEditMode" (click)="resetForm()">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .category-admin-wrapper {
      padding-top: 30px;
      padding-bottom: 60px;
    }
    .page-title {
      font-size: 2.25rem;
      color: white;
      margin-bottom: 24px;
    }
    .category-grid-layout {
      display: grid;
      grid-template-columns: 1fr;
      gap: 30px;
    }
    @media (min-width: 768px) {
      .category-grid-layout {
        grid-template-columns: 1.5fr 1fr;
      }
    }
    .divider {
      border: 0;
      border-top: 1px solid var(--border-color);
      margin: 16px 0;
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
    .form-buttons {
      display: flex;
      gap: 10px;
    }
    .flex-grow {
      flex-grow: 1;
    }
    .mt-4 { margin-top: 16px; }
  `]
})
export class CategoryAdminComponent implements OnInit {
  categories: Category[] = [];
  categoryName = '';
  isEditMode = false;
  editingCategoryId: number | null = null;

  constructor(
    private categoryService: CategoryService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoryService.list().subscribe({
      next: (data) => this.categories = data,
      error: () => this.notificationService.error('Failed to load categories list.')
    });
  }

  editCategory(cat: Category): void {
    this.isEditMode = true;
    this.editingCategoryId = cat.id!;
    this.categoryName = cat.name;
  }

  resetForm(): void {
    this.isEditMode = false;
    this.editingCategoryId = null;
    this.categoryName = '';
  }

  saveCategory(): void {
    if (!this.categoryName.trim()) return;

    if (this.isEditMode && this.editingCategoryId !== null) {
      this.categoryService.update(this.editingCategoryId, { name: this.categoryName }).subscribe({
        next: () => {
          this.notificationService.success('Category updated successfully.');
          this.loadCategories();
          this.resetForm();
        },
        error: () => this.notificationService.error('Failed to update category.')
      });
    } else {
      this.categoryService.create({ name: this.categoryName }).subscribe({
        next: () => {
          this.notificationService.success('Category created successfully.');
          this.loadCategories();
          this.resetForm();
        },
        error: () => this.notificationService.error('Failed to create category.')
      });
    }
  }

  deleteCategory(id: number): void {
    if (confirm('Are you sure you want to delete this category? All related products may be affected.')) {
      this.categoryService.delete(id).subscribe({
        next: () => {
          this.notificationService.success('Category deleted successfully.');
          this.loadCategories();
        },
        error: () => this.notificationService.error('Failed to delete category.')
      });
    }
  }
}
