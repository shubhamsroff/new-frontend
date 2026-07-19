import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="footer-wrapper">
      <div class="container footer-content">
        <p>&copy; 2026 SmartBazar E-Commerce. Developed for Portfolio presentation.</p>
        <div class="footer-links">
          <span>Clean Architecture</span>
          <span>&bull;</span>
          <span>Spring Boot 3.x</span>
          <span>&bull;</span>
          <span>Angular 19</span>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .footer-wrapper {
      border-top: 1px solid var(--border-color);
      padding: 24px 0;
      margin-top: auto;
      background: rgba(10, 10, 15, 0.5);
    }
    .footer-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 10px;
      color: var(--text-secondary);
      font-size: 0.85rem;
      text-align: center;
    }
    .footer-links {
      display: flex;
      gap: 8px;
      color: var(--text-muted);
      font-weight: 500;
    }
  `]
})
export class FooterComponent {}
