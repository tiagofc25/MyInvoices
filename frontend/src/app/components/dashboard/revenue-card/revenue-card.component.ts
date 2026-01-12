import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-revenue-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bento-card revenue-card large-card">
      <div class="card-header">
        <div class="card-icon revenue-icon">
          <i class="pi pi-chart-line"></i>
        </div>
        <div class="card-title-section">
          <h3 class="card-title">Chiffre d'Affaires</h3>
          <p class="card-count">Ce mois</p>
        </div>
      </div>
      <div class="revenue-content">
        <div class="revenue-stats">
          <div class="revenue-item">
            <div class="revenue-label">Chiffre d'affaires actuel</div>
            <div class="revenue-amount current">{{ formatAmount(monthlyRevenue) }}</div>
            <p class="revenue-description">Factures payées</p>
          </div>
          <div class="revenue-item">
            <div class="revenue-label">Chiffre d'affaires potentiel</div>
            <div class="revenue-amount potential">{{ formatAmount(potentialRevenue) }}</div>
            <p class="revenue-description">Factures en attente</p>
          </div>
        </div>
        <div class="revenue-evolution" *ngIf="evolution !== null">
          <div class="evolution-indicator" [class.positive]="evolution! > 0" [class.negative]="evolution! < 0">
            <i class="pi" [class.pi-arrow-up]="evolution! > 0" [class.pi-arrow-down]="evolution! < 0"></i>
            <span>{{ evolution! > 0 ? '+' : '' }}{{ evolution | number:'1.1-1' }}%</span>
          </div>
          <p class="evolution-description">par rapport au mois précédent</p>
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
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
    }

    .large-card {
      grid-column: span 2;
    }

    @media (max-width: 1200px) {
      .large-card {
        grid-column: span 1;
      }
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

    .revenue-card {
      --card-gradient-start: #3b82f6;
      --card-gradient-end: #2563eb;
    }

    .revenue-icon {
      background-color: #dbeafe;
      color: #2563eb;
    }

    .revenue-content {
      padding: 24px 0;
    }

    .revenue-stats {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      margin-bottom: 24px;
    }

    .revenue-item {
      text-align: center;
    }

    .revenue-label {
      font-size: 0.875rem;
      color: var(--gray-600);
      margin-bottom: 8px;
      font-weight: 500;
    }

    .revenue-amount {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 8px;
      line-height: 1.2;
    }

    .revenue-amount.current {
      color: var(--gray-800);
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .revenue-amount.potential {
      color: var(--gray-800);
      background: linear-gradient(135deg, #f59e0b, #d97706);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .revenue-description {
      font-size: 0.875rem;
      color: var(--gray-500);
      margin: 0;
    }

    .revenue-evolution {
      text-align: center;
      padding-top: 24px;
      border-top: 1px solid var(--gray-200);
    }

    .evolution-indicator {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      border-radius: 8px;
      font-size: 1.125rem;
      font-weight: 600;
      margin-bottom: 8px;
    }

    .evolution-indicator.positive {
      background-color: #d1fae5;
      color: #059669;
    }

    .evolution-indicator.negative {
      background-color: #fee2e2;
      color: #dc2626;
    }

    .evolution-indicator i {
      font-size: 1rem;
    }

    .evolution-description {
      font-size: 0.875rem;
      color: var(--gray-500);
      margin: 0;
    }

    @media (max-width: 768px) {
      .revenue-stats {
        grid-template-columns: 1fr;
        gap: 24px;
      }

      .revenue-amount {
        font-size: 2rem;
      }
    }
  `]
})
export class RevenueCardComponent {
  @Input() monthlyRevenue: number = 0;
  @Input() potentialRevenue: number = 0;
  @Input() evolution: number | null = null;

  formatAmount(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  }
}

