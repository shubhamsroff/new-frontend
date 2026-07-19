import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../services/user.service';
import { NotificationService } from '../../../services/notification.service';
import { User } from '../../../models/types';

@Component({
  selector: 'app-customer-admin',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="customer-admin-wrapper container animate-fade-in">
      <h1 class="page-title">Manage Customer Accounts</h1>

      @if (loading) {
        <div class="loader-container">
          <div class="spinner"></div>
          <p>Retrieving user directory...</p>
        </div>
      } @else {
        @if (customers.length === 0) {
          <div class="empty-view glass-panel">
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="empty-icon"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>
            <h3>No Customers Registered</h3>
            <p>Once users sign up, their profiles will appear here.</p>
          </div>
        } @else {
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Default Address</th>
                  <th>Registered</th>
                  <th style="width: 100px; text-align: right;">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (cust of customers; track cust.id) {
                  <tr>
                    <td>#{{ cust.id }}</td>
                    <td><strong>{{ cust.name }}</strong></td>
                    <td>{{ cust.email }}</td>
                    <td>{{ cust.phone || 'Not specified' }}</td>
                    <td>
                      <span class="address-cell" [title]="cust.address || ''">
                        {{ cust.address || 'Not specified' }}
                      </span>
                    </td>
                    <td>{{ cust.createdAt | date:'mediumDate' }}</td>
                    <td style="text-align: right;">
                      <button class="action-btn delete-btn" (click)="deleteCustomer(cust.id!, cust.name)" aria-label="Delete customer">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .customer-admin-wrapper {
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
    .empty-view {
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
    .empty-view h3 {
      color: white;
      margin-bottom: 10px;
    }
    .address-cell {
      display: inline-block;
      max-width: 200px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: var(--text-secondary);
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
    .delete-btn:hover {
      color: var(--danger);
      background: var(--danger-glow);
    }
  `]
})
export class CustomerAdminComponent implements OnInit {
  customers: User[] = [];
  loading = true;

  constructor(
    private userService: UserService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.loading = true;
    this.userService.getCustomers().subscribe({
      next: (data) => {
        this.customers = data;
        this.loading = false;
      },
      error: () => {
        this.notificationService.error('Failed to load customers list.');
        this.loading = false;
      }
    });
  }

  deleteCustomer(id: number, name: string): void {
    if (confirm(`Are you sure you want to permanently delete customer account: ${name}?`)) {
      this.userService.deleteCustomer(id).subscribe({
        next: () => {
          this.notificationService.success(`Customer ${name} deleted successfully.`);
          this.loadCustomers();
        },
        error: () => this.notificationService.error('Failed to delete customer.')
      });
    }
  }
}
