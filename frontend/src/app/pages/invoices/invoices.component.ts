import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { Invoice } from '../../models/invoice.model';
import { InvoiceService } from '../../services/invoice.service';

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [CommonModule, ButtonModule, TableModule, TagModule],
  template: `
    <div class="invoices-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Factures</h1>
          <p class="page-subtitle">Gérez vos factures</p>
        </div>
        <button pButton label="Nouvelle facture" icon="pi pi-plus"></button>
      </div>

      <!-- Loading state -->
      <div *ngIf="loading" class="loading-state">
        <i class="pi pi-spin pi-spinner" style="font-size: 2rem"></i>
        <p>Chargement des factures...</p>
      </div>

      <!-- Error state -->
      <div *ngIf="error" class="error-state">
        <div class="error-icon">
          <i class="pi pi-exclamation-triangle"></i>
        </div>
        <h3>Erreur de chargement</h3>
        <p>{{ error }}</p>
        <button pButton label="Réessayer" icon="pi pi-refresh" (click)="loadInvoices()"></button>
      </div>

      <!-- Invoices table -->
      <div *ngIf="!loading && !error && invoices.length > 0" class="invoices-table">
        <p-table [value]="invoices" [tableStyle]="{'min-width': '60rem'}" styleClass="p-datatable-striped">
          <ng-template pTemplate="header">
            <tr>
              <th>Numéro</th>
              <th>Client</th>
              <th>Date</th>
              <th>Échéance</th>
              <th>Total TTC</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-invoice>
            <tr>
              <td><strong>{{ invoice.invoiceNumber }}</strong></td>
              <td>{{ invoice.client?.companyName || 'Client #' + invoice.clientId }}</td>
              <td>{{ invoice.issueDate | date:'dd/MM/yyyy' }}</td>
              <td>{{ invoice.dueDate | date:'dd/MM/yyyy' }}</td>
              <td><strong>{{ invoice.totalTTC | currency:'EUR':'symbol':'1.2-2':'fr' }}</strong></td>
              <td>
                <p-tag [value]="invoice.status" [severity]="getStatusSeverity(invoice.status)"></p-tag>
              </td>
              <td>
                <button pButton icon="pi pi-eye" class="p-button-text p-button-sm"></button>
                <button pButton icon="pi pi-pencil" class="p-button-text p-button-sm"></button>
                <button pButton icon="pi pi-trash" class="p-button-text p-button-danger p-button-sm"></button>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- Empty state -->
      <div *ngIf="!loading && !error && invoices.length === 0" class="empty-state">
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

    .loading-state,
    .error-state {
      background: #ffffff;
      border-radius: 12px;
      border: 1px solid var(--gray-200);
      padding: 64px 24px;
      text-align: center;
    }

    .error-icon {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background-color: #fee2e2;
      color: #dc2626;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      font-size: 2rem;
    }

    .invoices-table {
      background: #ffffff;
      border-radius: 12px;
      border: 1px solid var(--gray-200);
      overflow: hidden;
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

    .empty-state h3,
    .error-state h3 {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--gray-700);
      margin: 0 0 8px 0;
    }

    .empty-state p,
    .error-state p {
      color: var(--gray-500);
      margin: 0 0 16px 0;
    }
  `]
})
export class InvoicesComponent implements OnInit {
  invoices: Invoice[] = [];
  loading = true;
  error: string | null = null;

  constructor(private invoiceService: InvoiceService) {}

  ngOnInit(): void {
    this.loadInvoices();
  }

  loadInvoices(): void {
    this.loading = true;
    this.error = null;
    
    this.invoiceService.getInvoices().subscribe({
      next: (invoices) => {
        this.invoices = invoices;
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des factures:', err);
        this.error = 'Impossible de charger les factures. Vérifiez votre connexion.';
        this.loading = false;
      }
    });
  }

  getStatusSeverity(status: string): 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast' | undefined {
    switch (status) {
      case 'Paid': return 'success';
      case 'Finalized': return 'info';
      case 'Draft': return 'warn';
      default: return 'secondary';
    }
  }
}

