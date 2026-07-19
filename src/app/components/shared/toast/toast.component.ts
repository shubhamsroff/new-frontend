import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, ToastMessage } from '../../../services/notification.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      @for (toast of toasts$ | async; track toast.id) {
        <div class="toast" [ngClass]="getToastClass(toast.type)">
          <div class="toast-icon">
            @if (toast.type === 'success') {
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            } @else if (toast.type === 'error') {
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
            } @else if (toast.type === 'warning') {
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            } @else {
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
            }
          </div>
          <div class="toast-content">
            <p>{{ toast.message }}</p>
          </div>
          <button class="toast-close" (click)="removeToast(toast.id)">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-icon {
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .toast-content p {
      margin: 0;
      font-size: 0.9rem;
      font-weight: 500;
    }
    .toast-close {
      background: transparent;
      border: none;
      color: inherit;
      cursor: pointer;
      opacity: 0.6;
      display: flex;
      padding: 2px;
      transition: opacity 0.2s;
    }
    .toast-close:hover {
      opacity: 1;
    }
    .toast-success {
      background: rgba(16, 185, 129, 0.95);
      border-left: 4px solid #047857;
      color: white;
    }
    .toast-error {
      background: rgba(239, 68, 68, 0.95);
      border-left: 4px solid #b91c1c;
      color: white;
    }
    .toast-warning {
      background: rgba(245, 158, 11, 0.95);
      border-left: 4px solid #d97706;
      color: white;
    }
    .toast-info {
      background: rgba(99, 102, 241, 0.95);
      border-left: 4px solid #4338ca;
      color: white;
    }
  `]
})
export class ToastComponent {
  toasts$: Observable<ToastMessage[]>;

  constructor(private notificationService: NotificationService) {
    this.toasts$ = this.notificationService.toasts$;
  }

  removeToast(id: number): void {
    this.notificationService.remove(id);
  }

  getToastClass(type: string): string {
    return `toast-${type}`;
  }
}
