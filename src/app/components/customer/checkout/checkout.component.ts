import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../../services/cart.service';
import { OrderService } from '../../../services/order.service';
import { PaymentService } from '../../../services/payment.service';
import { AuthService } from '../../../services/auth.service';
import { NotificationService } from '../../../services/notification.service';
import { CartItem } from '../../../models/types';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="checkout-wrapper container animate-fade-in">
      <h1 class="page-title">Checkout</h1>

      @if (orderPlacedSuccess) {
        <div class="success-screen glass-panel animate-fade-in">
          <div class="success-icon">
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          </div>
          <h2>Order Placed Successfully!</h2>
          <p class="order-id-txt" *ngIf="placedOrder">Order reference: <strong>#{{ placedOrder.id }}</strong></p>
          <p>Thank you for shopping with SmartBazar. Your order is now being processed.</p>
          <div class="success-actions">
            <a routerLink="/orders" class="btn btn-primary">Track My Orders</a>
            <a routerLink="/" class="btn btn-secondary">Continue Shopping</a>
          </div>
        </div>
      } @else {
        <div class="checkout-layout">
          <!-- Main Checkout Form -->
          <div class="checkout-main">
            <form [formGroup]="checkoutForm" (ngSubmit)="onSubmit()">
              <!-- Step 1: Shipping Details -->
              <div class="glass-card section-card">
                <h2 class="section-title">1. Shipping Information</h2>
                <div class="form-group">
                  <label class="form-label" for="name">Recipient Name</label>
                  <input type="text" id="name" formControlName="name" class="form-input" placeholder="John Doe">
                  <span class="error-msg" *ngIf="isFieldInvalid('name')">Recipient name is required</span>
                </div>

                <div class="form-grid">
                  <div class="form-group">
                    <label class="form-label" for="phone">Contact Phone</label>
                    <input type="text" id="phone" formControlName="phone" class="form-input" placeholder="e.g. 9876543210">
                    <span class="error-msg" *ngIf="isFieldInvalid('phone')">Phone number is required</span>
                  </div>
                </div>

                <div class="form-group">
                  <label class="form-label" for="address">Delivery Address</label>
                  <textarea id="address" formControlName="address" rows="3" class="form-input" placeholder="Street name, landmark, city, state, pincode"></textarea>
                  <span class="error-msg" *ngIf="isFieldInvalid('address')">Delivery address is required</span>
                </div>
              </div>

              <!-- Step 2: Payment Method -->
              <div class="glass-card section-card mt-4">
                <h2 class="section-title">2. Payment Method</h2>
                
                <div class="payment-options">
                  <label class="payment-radio" [class.selected]="checkoutForm.get('paymentMethod')?.value === 'CARD'">
                    <input type="radio" value="CARD" formControlName="paymentMethod" (change)="onPaymentMethodChange('CARD')">
                    <span class="radio-label">Credit/Debit Card</span>
                  </label>
                  <label class="payment-radio" [class.selected]="checkoutForm.get('paymentMethod')?.value === 'UPI'">
                    <input type="radio" value="UPI" formControlName="paymentMethod" (change)="onPaymentMethodChange('UPI')">
                    <span class="radio-label">UPI Payment</span>
                  </label>
                  <label class="payment-radio" [class.selected]="checkoutForm.get('paymentMethod')?.value === 'COD'">
                    <input type="radio" value="COD" formControlName="paymentMethod" (change)="onPaymentMethodChange('COD')">
                    <span class="radio-label">Cash on Delivery (COD)</span>
                  </label>
                </div>

                <!-- Card Details Form -->
                @if (checkoutForm.get('paymentMethod')?.value === 'CARD') {
                  <div class="payment-fields-box animate-fade-in" formGroupName="cardDetails">
                    <div class="form-group">
                      <label class="form-label" for="cardNumber">Card Number</label>
                      <input type="text" id="cardNumber" formControlName="cardNumber" class="form-input" placeholder="16-digit card number (no spaces)">
                      <span class="error-msg" *ngIf="isFieldInvalid('cardDetails.cardNumber')">Please enter a valid 16-digit card number</span>
                    </div>
                    <div class="form-grid">
                      <div class="form-group">
                        <label class="form-label" for="expiry">Expiry Date</label>
                        <input type="text" id="expiry" formControlName="expiry" class="form-input" placeholder="MM/YY">
                        <span class="error-msg" *ngIf="isFieldInvalid('cardDetails.expiry')">Required</span>
                      </div>
                      <div class="form-group">
                        <label class="form-label" for="cvv">CVV</label>
                        <input type="password" id="cvv" formControlName="cvv" class="form-input" placeholder="123">
                        <span class="error-msg" *ngIf="isFieldInvalid('cardDetails.cvv')">Required</span>
                      </div>
                    </div>
                  </div>
                }

                <!-- UPI Details Form -->
                @if (checkoutForm.get('paymentMethod')?.value === 'UPI') {
                  <div class="payment-fields-box animate-fade-in" formGroupName="upiDetails">
                    <div class="form-group">
                      <label class="form-label" for="upiId">UPI ID</label>
                      <input type="text" id="upiId" formControlName="upiId" class="form-input" placeholder="e.g. user@bank">
                      <span class="error-msg" *ngIf="isFieldInvalid('upiDetails.upiId')">Please enter a valid UPI ID (containing &#64;)</span>
                    </div>
                  </div>
                }

                <!-- COD Message -->
                @if (checkoutForm.get('paymentMethod')?.value === 'COD') {
                  <div class="payment-fields-box cod-box animate-fade-in">
                    <p>Cash on Delivery: Payment will be collected in cash when your package is delivered.</p>
                  </div>
                }
              </div>

              <button type="submit" [disabled]="loading" class="btn btn-accent w-100 mt-4 py-3 font-semibold">
                {{ loading ? 'Processing Order...' : 'Place Order & Pay' }}
              </button>
            </form>
          </div>

          <!-- Checkout Sidebar Summary -->
          <div class="checkout-sidebar">
            <div class="glass-card order-summary">
              <h3>Items Summary</h3>
              <hr class="divider">
              <div class="summary-items-list">
                @for (item of cartItems; track item.id) {
                  <div class="summary-item">
                    <div class="summary-item-left">
                      <span class="item-qty">{{ item.quantity }} x</span>
                      <span class="item-name">{{ item.product.name }}</span>
                    </div>
                    <span class="item-total">\${{ (item.product.price * item.quantity).toFixed(2) }}</span>
                  </div>
                }
              </div>
              <hr class="divider">
              <div class="summary-row">
                <span>Subtotal</span>
                <span>\${{ getSubtotal().toFixed(2) }}</span>
              </div>
              <div class="summary-row">
                <span>Shipping</span>
                <span class="free-text">FREE</span>
              </div>
              <hr class="divider">
              <div class="summary-row total-row">
                <span>Order Total</span>
                <span>\${{ getSubtotal().toFixed(2) }}</span>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .checkout-wrapper {
      padding-top: 30px;
      padding-bottom: 60px;
    }
    .page-title {
      font-size: 2.25rem;
      color: white;
      margin-bottom: 24px;
    }
    .checkout-layout {
      display: grid;
      grid-template-columns: 1fr;
      gap: 30px;
    }
    @media (min-width: 992px) {
      .checkout-layout {
        grid-template-columns: 2fr 1fr;
      }
    }
    .section-card {
      background: var(--bg-secondary);
    }
    .section-title {
      font-size: 1.25rem;
      color: white;
      margin-bottom: 20px;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 10px;
    }
    .form-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 16px;
    }
    @media (min-width: 576px) {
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
    .payment-options {
      display: grid;
      grid-template-columns: 1fr;
      gap: 12px;
      margin-bottom: 20px;
    }
    @media (min-width: 576px) {
      .payment-options {
        grid-template-columns: repeat(3, 1fr);
      }
    }
    .payment-radio {
      border: 1px solid var(--border-color);
      padding: 16px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: var(--transition);
      background: rgba(255, 255, 255, 0.01);
    }
    .payment-radio input {
      display: none;
    }
    .payment-radio.selected {
      border-color: var(--primary);
      background: var(--primary-glow);
      box-shadow: 0 4px 12px var(--primary-glow);
    }
    .radio-label {
      color: white;
      font-size: 0.9rem;
      font-weight: 600;
    }
    .payment-fields-box {
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      padding: 20px;
      background: rgba(255, 255, 255, 0.02);
      margin-top: 16px;
    }
    .cod-box p {
      color: var(--text-secondary);
      font-size: 0.95rem;
      line-height: 1.5;
    }
    .summary-items-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 200px;
      overflow-y: auto;
      margin-bottom: 12px;
    }
    .summary-item {
      display: flex;
      justify-content: space-between;
      font-size: 0.9rem;
      color: var(--text-secondary);
    }
    .summary-item-left {
      display: flex;
      gap: 8px;
    }
    .item-qty {
      font-weight: 700;
      color: white;
    }
    .item-name {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 140px;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.9rem;
      color: var(--text-secondary);
      margin-bottom: 10px;
    }
    .free-text {
      color: var(--accent);
      font-weight: 600;
    }
    .total-row {
      font-size: 1.15rem;
      font-weight: 700;
      color: white;
    }
    .divider {
      border: 0;
      border-top: 1px solid var(--border-color);
      margin: 14px 0;
    }
    .success-screen {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 60px;
      max-width: 600px;
      margin: 0 auto;
    }
    .success-icon {
      color: var(--accent);
      background: var(--accent-glow);
      padding: 20px;
      border-radius: 50%;
      margin-bottom: 24px;
      box-shadow: 0 0 20px var(--accent-glow);
    }
    .success-screen h2 {
      color: white;
      margin-bottom: 8px;
    }
    .order-id-txt {
      font-size: 1rem;
      color: var(--text-secondary);
      margin-bottom: 16px;
    }
    .success-actions {
      display: flex;
      gap: 16px;
      margin-top: 30px;
    }
    .mt-4 { margin-top: 16px; }
    .w-100 { width: 100%; }
    .font-semibold { font-weight: 600; }
  `]
})
export class CheckoutComponent implements OnInit {
  checkoutForm!: FormGroup;
  cartItems: CartItem[] = [];
  loading = false;
  orderPlacedSuccess = false;
  placedOrder: any = null;

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private orderService: OrderService,
    private paymentService: PaymentService,
    private authService: AuthService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.currentUserValue;
    if (!user) {
      this.notificationService.warning('Please sign in to complete checkout.');
      this.router.navigate(['/login']);
      return;
    }

    this.cartService.cartItems$.subscribe(items => this.cartItems = items);
    if (this.cartItems.length === 0) {
      this.notificationService.warning('Your cart is empty.');
      this.router.navigate(['/']);
      return;
    }

    this.initForm(user);
  }

  initForm(user: any): void {
    this.checkoutForm = this.fb.group({
      name: [user.name || '', Validators.required],
      phone: [user.phone || '', Validators.required],
      address: [user.address || '', Validators.required],
      paymentMethod: ['COD', Validators.required],
      cardDetails: this.fb.group({
        cardNumber: ['', [Validators.pattern('\\d{16}')]],
        expiry: [''],
        cvv: ['']
      }),
      upiDetails: this.fb.group({
        upiId: ['']
      })
    });

    // Make validators dynamic based on payment selection
    this.onPaymentMethodChange('COD');
  }

  onPaymentMethodChange(method: string): void {
    const cardGroup = this.checkoutForm.get('cardDetails');
    const upiGroup = this.checkoutForm.get('upiDetails');

    if (method === 'CARD') {
      cardGroup?.get('cardNumber')?.setValidators([Validators.required, Validators.pattern('\\d{16}')]);
      cardGroup?.get('expiry')?.setValidators([Validators.required]);
      cardGroup?.get('cvv')?.setValidators([Validators.required]);
      upiGroup?.get('upiId')?.clearValidators();
    } else if (method === 'UPI') {
      upiGroup?.get('upiId')?.setValidators([Validators.required, Validators.pattern('.+@.+')]);
      cardGroup?.get('cardNumber')?.clearValidators();
      cardGroup?.get('expiry')?.clearValidators();
      cardGroup?.get('cvv')?.clearValidators();
    } else {
      cardGroup?.get('cardNumber')?.clearValidators();
      cardGroup?.get('expiry')?.clearValidators();
      cardGroup?.get('cvv')?.clearValidators();
      upiGroup?.get('upiId')?.clearValidators();
    }

    cardGroup?.get('cardNumber')?.updateValueAndValidity();
    cardGroup?.get('expiry')?.updateValueAndValidity();
    cardGroup?.get('cvv')?.updateValueAndValidity();
    upiGroup?.get('upiId')?.updateValueAndValidity();
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.checkoutForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  getSubtotal(): number {
    return this.cartItems.reduce((acc, curr) => acc + (curr.product.price * curr.quantity), 0);
  }

  onSubmit(): void {
    if (this.checkoutForm.invalid) {
      this.checkoutForm.markAllAsTouched();
      return;
    }

    const user = this.authService.currentUserValue;
    if (!user) return;

    this.loading = true;
    const { name, phone, address, paymentMethod, cardDetails, upiDetails } = this.checkoutForm.value;

    // Step 1: Place the order on the backend
    this.orderService.placeOrder(user.id!, paymentMethod, address, phone).subscribe({
      next: (order) => {
        this.placedOrder = order;

        if (paymentMethod === 'COD') {
          // COD completes immediately (no online payment step)
          this.loading = false;
          this.orderPlacedSuccess = true;
          this.cartService.loadCart(user.id!);
          this.notificationService.success('Order placed successfully via Cash on Delivery.');
        } else {
          // Card or UPI mock payment processing
          let accountDetails = '';
          if (paymentMethod === 'CARD') {
            accountDetails = cardDetails.cardNumber;
          } else if (paymentMethod === 'UPI') {
            accountDetails = upiDetails.upiId;
          }

          this.paymentService.processPayment(order.id!, paymentMethod, accountDetails).subscribe({
            next: (updatedOrder) => {
              this.placedOrder = updatedOrder;
              this.loading = false;
              this.orderPlacedSuccess = true;
              this.cartService.loadCart(user.id!);
              this.notificationService.success('Mock payment successful! Order confirmed.');
            },
            error: (err) => {
              this.loading = false;
              const msg = err.error?.error || 'Mock payment transaction failed.';
              this.notificationService.error(msg);
            }
          });
        }
      },
      error: (err) => {
        this.loading = false;
        const msg = err.error?.error || 'Failed to place order.';
        this.notificationService.error(msg);
      }
    });
  }
}
