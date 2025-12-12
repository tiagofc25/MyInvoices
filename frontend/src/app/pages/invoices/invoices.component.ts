import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="invoices-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Factures</h1>
          <p class="page-subtitle">Gérez vos factures</p>
        </div>
        <button pButton label="Nouvelle facture" icon="pi pi-plus"></button>
      </div>

      <div class="empty-state">
        <div class="empty-icon">
          <i class="pi pi-file"></i>
        </div>
        <h3>Aucune facture</h3>
        <p>Commencez par créer votre première facture</p>
      </div>
    </div>
  `,
  styles: [`
    .invoices-page {
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 32px;
    }

    .page-title {
      font-size: 1.75rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 4px 0;
    }

    .page-subtitle {
      font-size: 0.9375rem;
      color: var(--gray-500);
      margin: 0;
    }

    .empty-state {
      background: #ffffff;
      border-radius: 12px;
      border: 1px solid var(--gray-200);
      padding: 64px 24px;
      text-align: center;
    }

    .empty-icon {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background-color: var(--gray-100);
      color: var(--gray-400);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      font-size: 2rem;
    }

    .empty-state h3 {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--gray-700);
      margin: 0 0 8px 0;
    }

    .empty-state p {
      color: var(--gray-500);
      margin: 0;
    }
  `]
})
export class InvoicesComponent {}

