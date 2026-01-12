import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardInvoiceSummary } from '../../../models/dashboard.model';

@Component({
  selector: 'app-invoice-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bento-card" [ngClass]="cardClass" (click)="cardClick.emit()">
      <div class="card-header">
        <div class="card-icon" [ngClass]="iconClass">
          <i class="pi" [ngClass]="icon"></i>
        </div>
        <div class="card-title-section">
          <h3 class="card-title">{{ title }}</h3>
          <p class="card-count">{{ count }} {{ countLabel }}</p>
        </div>
      </div>
      <div class="card-list">
        <div class="invoice-item" *ngFor="let invoice of invoices">
          <div class="invoice-info">
            <span class="invoice-number">{{ invoice.invoiceNumber }}</span>
            <span class="invoice-client">{{ invoice.clientName }}</span>
          </div>
          <span class="invoice-amount">{{ formatAmount(invoice.amount) }}</span>
        </div>
        <div *ngIf="!invoices || invoices.length === 0" class="empty-state">
          Aucune facture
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

    .card-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .invoice-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px;
      background-color: var(--gray-50);
      border-radius: 8px;
      transition: background-color 0.2s ease;
    }

    .invoice-item:hover {
      background-color: var(--gray-100);
    }

    .invoice-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .invoice-number {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--gray-800);
    }

    .invoice-client {
      font-size: 0.8125rem;
      color: var(--gray-500);
    }

    .invoice-amount {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--gray-800);
    }

    .empty-state {
      padding: 20px;
      text-align: center;
      color: var(--gray-400);
      font-size: 0.875rem;
    }

    /* Paid Card */
    .paid-card {
      --card-gradient-start: #10b981;
      --card-gradient-end: #059669;
    }

    .paid-icon {
      background-color: #d1fae5;
      color: #059669;
    }

    /* Pending Card */
    .pending-card {
      --card-gradient-start: #f59e0b;
      --card-gradient-end: #d97706;
    }

    .pending-icon {
      background-color: #fef3c7;
      color: #d97706;
    }

    /* Draft Card */
    .draft-card {
      --card-gradient-start: #8b5cf6;
      --card-gradient-end: #7c3aed;
    }

    .draft-icon {
      background-color: #ede9fe;
      color: #7c3aed;
    }
  `]
})
export class InvoiceCardComponent {
  @Input() title: string = '';
  @Input() count: number = 0;
  @Input() countLabel: string = 'factures';
  @Input() invoices: DashboardInvoiceSummary[] = [];
  @Input() cardClass: string = '';
  @Input() iconClass: string = '';
  @Input() icon: string = 'pi-file';
  @Output() cardClick = new EventEmitter<void>();

  formatAmount(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  }
}

