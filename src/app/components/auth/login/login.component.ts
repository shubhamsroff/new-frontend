import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { NotificationService } from '../../../services/notification.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-container container animate-fade-in">
      <div class="auth-card glass-card">
        <h2 class="auth-title">Welcome Back</h2>
        <p class="auth-subtitle">Sign in to your SmartBazar account</p>
        
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label class="form-label" for="email">Email Address</label>
            <input type="email" id="email" formControlName="email" class="form-input" placeholder="name@domain.com">
            <span class="error-msg" *ngIf="isFieldInvalid('email')">Please enter a valid email address</span>
          </div>

          <div class="form-group">
            <label class="form-label" for="password">Password</label>
            <input type="password" id="password" formControlName="password" class="form-input" placeholder="••••••••">
            <span class="error-msg" *ngIf="isFieldInvalid('password')">Password is required (min 6 characters)</span>
          </div>

          <!-- Admin Login Toggle -->
          <div class="admin-toggle">
            <label class="checkbox-container">
              <input type="checkbox" formControlName="isAdmin">
              <span class="checkmark"></span>
              Sign in as Administrator
            </label>
          </div>

          <button type="submit" [disabled]="loading" class="btn btn-primary w-100 mt-3">
            {{ loading ? 'Signing In...' : 'Sign In' }}
          </button>
        </form>

        <p class="auth-footer">
          Don't have an account? <a routerLink="/register">Register here</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: calc(100vh - 160px);
      padding: 40px 0;
    }
    .auth-card {
      width: 100%;
      max-width: 420px;
    }
    .auth-title {
      font-size: 2rem;
      text-align: center;
      margin-bottom: 6px;
      background: linear-gradient(135deg, white 0%, var(--text-secondary) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .auth-subtitle {
      text-align: center;
      color: var(--text-secondary);
      font-size: 0.9rem;
      margin-bottom: 30px;
    }
    .error-msg {
      color: var(--danger);
      font-size: 0.8rem;
      margin-top: 6px;
      display: block;
    }
    .admin-toggle {
      margin-top: 15px;
    }
    .checkbox-container {
      display: flex;
      align-items: center;
      position: relative;
      padding-left: 28px;
      cursor: pointer;
      font-size: 0.875rem;
      color: var(--text-secondary);
      user-select: none;
    }
    .checkbox-container input {
      position: absolute;
      opacity: 0;
      cursor: pointer;
      height: 0;
      width: 0;
    }
    .checkmark {
      position: absolute;
      top: 1px;
      left: 0;
      height: 18px;
      width: 18px;
      background-color: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--border-color);
      border-radius: 4px;
      transition: var(--transition);
    }
    .checkbox-container:hover input ~ .checkmark {
      border-color: var(--border-color-hover);
    }
    .checkbox-container input:checked ~ .checkmark {
      background-color: var(--primary);
      border-color: var(--primary);
    }
    .checkmark:after {
      content: "";
      position: absolute;
      display: none;
    }
    .checkbox-container input:checked ~ .checkmark:after {
      display: block;
    }
    .checkbox-container .checkmark:after {
      left: 6px;
      top: 2px;
      width: 4px;
      height: 9px;
      border: solid white;
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
    }
    .auth-footer {
      text-align: center;
      margin-top: 24px;
      font-size: 0.9rem;
      color: var(--text-secondary);
    }
    .auth-footer a {
      color: var(--primary);
      text-decoration: none;
      font-weight: 600;
    }
    .auth-footer a:hover {
      text-decoration: underline;
    }
    .w-100 {
      width: 100%;
    }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private notificationService: NotificationService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      isAdmin: [false]
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const { email, password, isAdmin } = this.loginForm.value;

    const authObs = isAdmin
      ? this.authService.adminLogin({ email, password })
      : this.authService.login({ email, password });

    authObs.subscribe({
      next: (user) => {
        this.loading = false;
        this.notificationService.success(`Welcome back, ${user.name}!`);
        if (user.role === 'ADMIN') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/']);
        }
      },
      error: (err) => {
        this.loading = false;
        const msg = err.error?.error || 'Authentication failed. Please verify credentials.';
        this.notificationService.error(msg);
      }
    });
  }
}
