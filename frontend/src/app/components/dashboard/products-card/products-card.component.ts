import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-products-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bento-card products-card" (click)="cardClick.emit()">
      <div class="card-header">
        <div class="card-icon products-icon">
          <i class="pi pi-box"></i>
        </div>
        <div class="card-title-section">
          <h3 class="card-title">Produits</h3>
          <p class="card-count">{{ count }} articles</p>
        </div>
      </div>
      <div class="products-content">
        <p class="products-description">Gérez vos produits et services</p>
        <div class="products-action">
          <i class="pi pi-arrow-right"></i>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .bento-card {
      background: #ffffff;
      border-radius: 16px;
      padding: 24px;
      border: 1px solid var(--gray-200);
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
    }

    .bento-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--card-gradient-start), var(--card-gradient-end));
      transform: scaleX(0);
      transition: transform 0.3s ease;
    }

    .bento-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
    }

    .bento-card:hover::before {
      transform: scaleX(1);
    }

    .card-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 20px;
    }

    .card-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      flex-shrink: 0;
    }

    .card-title-section {
      flex: 1;
    }

    .card-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 4px 0;
    }

    .card-count {
      font-size: 0.875rem;
      color: var(--gray-500);
      margin: 0;
    }

    .products-card {
      --card-gradient-start: #14b8a6;
      --card-gradient-end: #0d9488;
    }

    .products-icon {
      background-color: #ccfbf1;
      color: #0d9488;
    }

    .products-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 0;
    }

    .products-description {
      font-size: 0.9375rem;
      color: var(--gray-600);
      margin: 0;
    }

    .products-action {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      background-color: #ccfbf1;
      color: #0d9488;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s ease;
    }

    .bento-card:hover .products-action {
      transform: translateX(4px);
    }
  `]
})
export class ProductsCardComponent {
  @Input() count: number = 0;
  @Output() cardClick = new EventEmitter<void>();
}

