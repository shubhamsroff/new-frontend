import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { UserService } from '../../../services/user.service';
import { AuthService } from '../../../services/auth.service';
import { NotificationService } from '../../../services/notification.service';
import { User } from '../../../models/types';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="profile-wrapper container animate-fade-in">
      <h1 class="page-title">Manage Profile</h1>

      <div class="profile-layout" *ngIf="user">
        <!-- Profile Form Card -->
        <div class="glass-card profile-card">
          <form [formGroup]="profileForm" (ngSubmit)="onSubmit()">
            
            <div class="form-group">
              <label class="form-label" for="email">Email Address (Read-only)</label>
              <input type="email" id="email" [value]="user.email" class="form-input" disabled style="opacity: 0.5; cursor: not-allowed;">
            </div>

            <div class="form-group">
              <label class="form-label" for="name">Full Name</label>
              <input type="text" id="name" formControlName="name" class="form-input">
              <span class="error-msg" *ngIf="isFieldInvalid('name')">Name is required</span>
            </div>

            <div class="form-group">
              <label class="form-label" for="phone">Phone Number</label>
              <input type="text" id="phone" formControlName="phone" class="form-input" placeholder="e.g. 9876543210">
              <span class="error-msg" *ngIf="isFieldInvalid('phone')">Phone number is required</span>
            </div>

            <div class="form-group">
              <label class="form-label" for="address">Default Shipping Address</label>
              <textarea id="address" formControlName="address" rows="3" class="form-input" placeholder="Street, city, state, pin"></textarea>
              <span class="error-msg" *ngIf="isFieldInvalid('address')">Shipping address is required</span>
            </div>

            <hr class="divider">
            <h3 class="subsection-title">Change Password (Optional)</h3>
            <p class="subsection-desc">Leave password blank if you do not wish to change it.</p>

            <div class="form-group">
              <label class="form-label" for="password">New Password</label>
              <input type="password" id="password" formControlName="password" class="form-input" placeholder="••••••••">
              <span class="error-msg" *ngIf="isFieldInvalid('password')">Password must be at least 6 characters</span>
            </div>

            <div class="form-group">
              <label class="form-label" for="confirmPassword">Confirm New Password</label>
              <input type="password" id="confirmPassword" formControlName="confirmPassword" class="form-input" placeholder="••••••••">
              <span class="error-msg" *ngIf="profileForm.errors?.['passwordMismatch'] && profileForm.get('confirmPassword')?.touched">
                Passwords do not match
              </span>
            </div>

            <button type="submit" [disabled]="loading" class="btn btn-primary mt-3">
              {{ loading ? 'Saving Profile...' : 'Save Profile Changes' }}
            </button>
          </form>
        </div>

        <!-- Sidebar Info -->
        <div class="sidebar-card glass-panel p-4">
          <h3>Account Information</h3>
          <hr class="divider">
          <p class="info-row"><strong>Role:</strong> <span class="role-lbl">{{ user.role }}</span></p>
          <p class="info-row"><strong>Member Since:</strong> {{ user.createdAt ? (user.createdAt | date:'mediumDate') : 'Today' }}</p>
          <div class="card-glow-box">
            <h4>Security Note</h4>
            <p>Your password is encrypted using high-security BCrypt hashing algorithms directly in our backend system databases.</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-wrapper {
      padding-top: 30px;
      padding-bottom: 60px;
    }
    .page-title {
      font-size: 2.25rem;
      color: white;
      margin-bottom: 24px;
    }
    .profile-layout {
      display: grid;
      grid-template-columns: 1fr;
      gap: 30px;
    }
    @media (min-width: 992px) {
      .profile-layout {
        grid-template-columns: 2fr 1fr;
      }
    }
    .profile-card {
      background: var(--bg-secondary);
    }
    .divider {
      border: 0;
      border-top: 1px solid var(--border-color);
      margin: 24px 0;
    }
    .subsection-title {
      font-size: 1.15rem;
      color: white;
      margin-bottom: 4px;
    }
    .subsection-desc {
      font-size: 0.85rem;
      color: var(--text-muted);
      margin-bottom: 16px;
    }
    .error-msg {
      color: var(--danger);
      font-size: 0.8rem;
      margin-top: 6px;
      display: block;
    }
    .sidebar-card h3 {
      font-size: 1.2rem;
      color: white;
      margin-bottom: 16px;
    }
    .info-row {
      font-size: 0.9rem;
      color: var(--text-secondary);
      margin-bottom: 12px;
    }
    .role-lbl {
      color: var(--primary);
      font-weight: 700;
    }
    .card-glow-box {
      border: 1px dashed var(--primary);
      border-radius: var(--radius-sm);
      padding: 16px;
      margin-top: 24px;
      background: var(--primary-glow);
    }
    .card-glow-box h4 {
      color: white;
      font-size: 0.95rem;
      margin-bottom: 6px;
    }
    .card-glow-box p {
      color: var(--text-secondary);
      font-size: 0.8rem;
      line-height: 1.4;
    }
    .p-4 { padding: 24px; }
    .mt-3 { margin-top: 12px; }
  `]
})
export class ProfileComponent implements OnInit {
  user: User | null = null;
  profileForm!: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private authService: AuthService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.user = this.authService.currentUserValue;
    if (this.user) {
      this.initForm(this.user);
    }
  }

  initForm(user: User): void {
    this.profileForm = this.fb.group({
      name: [user.name, Validators.required],
      phone: [user.phone || '', Validators.required],
      address: [user.address || '', Validators.required],
      password: ['', [Validators.minLength(6)]],
      confirmPassword: ['']
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(g: FormGroup) {
    const pw = g.get('password')?.value;
    const cpw = g.get('confirmPassword')?.value;
    if (!pw) return null;
    return pw === cpw ? null : { passwordMismatch: true };
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.profileForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  onSubmit(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    if (!this.user || !this.user.id) return;

    this.loading = true;
    const { name, phone, address, password } = this.profileForm.value;

    const updatePayload: User = {
      email: this.user.email,
      name,
      phone,
      address,
      role: this.user.role,
      password: password ? password : undefined
    };

    this.userService.updateProfile(this.user.id, updatePayload).subscribe({
      next: (updatedUser) => {
        this.loading = false;
        this.authService.updateCurrentUser(updatedUser);
        this.user = updatedUser;
        this.profileForm.get('password')?.setValue('');
        this.profileForm.get('confirmPassword')?.setValue('');
        this.notificationService.success('Profile changes saved successfully.');
      },
      error: (err) => {
        this.loading = false;
        const msg = err.error?.error || 'Failed to update profile details.';
        this.notificationService.error(msg);
      }
    });
  }
}
