import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { MenuModule } from 'primeng/menu';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { MessageService, ConfirmationService } from 'primeng/api';
import { Invoice, InvoiceStatus } from '../../models/invoice.model';
import { Client } from '../../models/client.model';
import { InvoiceService } from '../../services/invoice.service';
import { CompanyService } from '../../services/company.service';

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    TableModule,
    TagModule,
    MenuModule,
    ToastModule,
    ConfirmDialogModule,
    DialogModule,
    TooltipModule,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast position="top-right"></p-toast>
    <p-confirmDialog></p-confirmDialog>

    <!-- Preview Dialog -->
    <p-dialog
      header="Prévisualisation de la facture"
      [(visible)]="showPreviewDialog"
      [modal]="true"
      [style]="{ width: '900px', height: '90vh' }"
      [maximizable]="true"
    >
      <div class="preview-container" *ngIf="selectedInvoice">
        <div class="invoice-preview">
          <!-- Invoice Header -->
          <div class="preview-header">
            <div class="company-info">
              <h2>Ma Société</h2>
              <p>123 Rue Example<br />75001 Paris, France</p>
            </div>
            <div class="invoice-info">
              <h1>FACTURE</h1>
              <p><strong>N°</strong> {{ selectedInvoice.invoiceNumber || 'BROUILLON' }}</p>
              <p><strong>Date:</strong> {{ selectedInvoice.issueDate | date : 'dd/MM/yyyy' }}</p>
              <p *ngIf="selectedInvoice.dueDate">
                <strong>Échéance:</strong> {{ selectedInvoice.dueDate | date : 'dd/MM/yyyy' }}
              </p>
            </div>
          </div>

          <!-- Client Info -->
          <div class="preview-client">
            <h3>Facturé à:</h3>
            <p>
              <strong>{{
                selectedInvoice.client?.name || 'Client #' + selectedInvoice.clientId
              }}</strong>
            </p>
            <p>{{ formatClientAddress(selectedInvoice.client) }}</p>
            <p *ngIf="selectedInvoice.client?.tva_number">
              TVA: {{ selectedInvoice.client?.tva_number }}
            </p>
          </div>

          <!-- Items Table -->
          <table class="preview-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Qté</th>
                <th>Prix unit. HT</th>
                <th>TVA</th>
                <th>Total HT</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of selectedInvoice.items">
                <td>{{ item.description || 'Sans description' }}</td>
                <td>{{ item.quantity }}</td>
                <td>{{ item.unitPrice | currency : 'EUR' : 'symbol' : '1.2-2' : 'fr' }}</td>
                <td>{{ item.vatRate }}%</td>
                <td>{{ item.totalHT | currency : 'EUR' : 'symbol' : '1.2-2' : 'fr' }}</td>
              </tr>
            </tbody>
          </table>

          <!-- Totals -->
          <div class="preview-totals">
            <div class="total-line">
              <span>Total HT</span>
              <strong>{{
                selectedInvoice.totalHT | currency : 'EUR' : 'symbol' : '1.2-2' : 'fr'
              }}</strong>
            </div>
            <div class="total-line">
              <span>TVA</span>
              <strong>{{
                selectedInvoice.totalVAT | currency : 'EUR' : 'symbol' : '1.2-2' : 'fr'
              }}</strong>
            </div>
            <div class="total-line total-ttc-preview">
              <span>Total TTC</span>
              <strong>{{
                selectedInvoice.totalTTC | currency : 'EUR' : 'symbol' : '1.2-2' : 'fr'
              }}</strong>
            </div>
          </div>

          <!-- Payment Conditions -->
          <div class="preview-footer" *ngIf="selectedInvoice.paymentConditions">
            <h4>Conditions de paiement</h4>
            <p>{{ selectedInvoice.paymentConditions }}</p>
          </div>

          <!-- Notes -->
          <div class="preview-notes" *ngIf="selectedInvoice.notes">
            <h4>Notes</h4>
            <p>{{ selectedInvoice.notes }}</p>
          </div>
        </div>
      </div>
      <ng-template pTemplate="footer">
        <button
          pButton
          label="Fermer"
          class="p-button-text"
          (click)="showPreviewDialog = false"
        ></button>
        <button
          pButton
          label="Voir détails"
          icon="pi pi-external-link"
          class="p-button-outlined"
          (click)="viewInvoice(selectedInvoice!); showPreviewDialog = false"
        ></button>
        <button
          *ngIf="selectedInvoice?.status !== 'Draft'"
          pButton
          label="Télécharger PDF"
          icon="pi pi-download"
          (click)="downloadPdf(selectedInvoice!)"
        ></button>
      </ng-template>
    </p-dialog>

    <div class="invoices-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Factures</h1>
          <p class="page-subtitle">Gérez vos factures</p>
        </div>
        <button
          pButton
          label="Nouvelle facture"
          icon="pi pi-plus"
          (click)="createInvoice()"
        ></button>
      </div>

      <!-- Invoices table -->
      <div *ngIf="invoices().length > 0" class="invoices-table">
        <p-table
          [value]="invoices()"
          [tableStyle]="{ 'min-width': '60rem' }"
          styleClass="p-datatable-striped"
          [paginator]="true"
          [rows]="10"
          [rowsPerPageOptions]="[10, 25, 50]"
        >
          <ng-template pTemplate="header">
            <tr>
              <th pSortableColumn="invoiceNumber">
                Numéro <p-sortIcon field="invoiceNumber"></p-sortIcon>
              </th>
              <th>Client</th>
              <th pSortableColumn="issueDate">Date <p-sortIcon field="issueDate"></p-sortIcon></th>
              <th pSortableColumn="dueDate">Échéance <p-sortIcon field="dueDate"></p-sortIcon></th>
              <th pSortableColumn="totalTTC">
                Total TTC <p-sortIcon field="totalTTC"></p-sortIcon>
              </th>
              <th pSortableColumn="status">Statut <p-sortIcon field="status"></p-sortIcon></th>
              <th style="width: 150px">Actions</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-invoice>
            <tr class="invoice-row" (click)="viewInvoice(invoice)">
              <td>
                <strong>{{ invoice.invoiceNumber || 'Brouillon' }}</strong>
              </td>
              <td>{{ invoice.client?.name || 'Client #' + invoice.clientId }}</td>
              <td>{{ invoice.issueDate | date : 'dd/MM/yyyy' }}</td>
              <td>{{ invoice.dueDate | date : 'dd/MM/yyyy' }}</td>
              <td>
                <strong>{{
                  invoice.totalTTC | currency : 'EUR' : 'symbol' : '1.2-2' : 'fr'
                }}</strong>
              </td>
              <td>
                <p-tag
                  [value]="getStatusLabel(invoice.status)"
                  [severity]="getStatusSeverity(invoice.status)"
                ></p-tag>
              </td>
              <td class="actions-cell" (click)="$event.stopPropagation()">
                <button
                  pButton
                  icon="pi pi-eye"
                  class="p-button-text p-button-sm"
                  pTooltip="Prévisualiser"
                  (click)="openPreview(invoice)"
                ></button>
                <button
                  *ngIf="invoice.status === 'Draft'"
                  pButton
                  icon="pi pi-pencil"
                  class="p-button-text p-button-sm"
                  pTooltip="Modifier"
                  (click)="editInvoice(invoice)"
                ></button>
                <button
                  *ngIf="invoice.status !== 'Draft'"
                  pButton
                  icon="pi pi-file-pdf"
                  class="p-button-text p-button-sm"
                  pTooltip="PDF"
                  (click)="downloadPdf(invoice)"
                ></button>
                <button
                  pButton
                  icon="pi pi-copy"
                  class="p-button-text p-button-sm"
                  pTooltip="Dupliquer"
                  (click)="duplicateInvoice(invoice)"
                ></button>
                <button
                  *ngIf="invoice.status === 'Draft'"
                  pButton
                  icon="pi pi-trash"
                  class="p-button-text p-button-danger p-button-sm"
                  pTooltip="Supprimer"
                  (click)="confirmDelete(invoice)"
                ></button>
              </td>
            </tr>
          </ng-template>
          <ng-template pTemplate="emptymessage">
            <tr>
              <td colspan="7" class="text-center">Aucune facture trouvée</td>
            </tr>
          </ng-template>
        </p-table>
      </div>

      <!-- Empty state -->
      <div *ngIf="invoices().length === 0 && !loading()" class="empty-state">
        <div class="empty-icon">
          <i class="pi pi-file"></i>
        </div>
        <h3>Aucune facture</h3>
        <p>Vous n'avez pas encore de factures enregistrées</p>
      </div>
    </div>
  `,
  styles: [
    `
      .invoices-page {
        animation: fadeIn 0.3s ease;
      }

      @keyframes fadeIn {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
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

      .invoice-row {
        cursor: pointer;
        transition: background-color 0.2s;
      }

      .invoice-row:hover {
        background-color: var(--gray-50);
      }

      .actions-cell {
        display: flex;
        gap: 4px;
      }

      /* Preview Dialog Styles */
      .preview-container {
        height: calc(90vh - 150px);
        overflow-y: auto;
        padding: 20px;
        background: #f5f5f5;
      }

      .invoice-preview {
        background: white;
        padding: 40px;
        max-width: 800px;
        margin: 0 auto;
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        font-family: 'Helvetica Neue', Arial, sans-serif;
      }

      .preview-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 40px;
        padding-bottom: 20px;
        border-bottom: 2px solid var(--primary-500);
      }

      .company-info h2 {
        margin: 0 0 8px 0;
        color: var(--primary-600);
        font-size: 1.5rem;
      }

      .company-info p {
        margin: 0;
        color: var(--gray-600);
        font-size: 0.875rem;
        line-height: 1.5;
      }

      .invoice-info {
        text-align: right;
      }

      .invoice-info h1 {
        margin: 0 0 12px 0;
        color: var(--gray-800);
        font-size: 2rem;
        letter-spacing: 2px;
      }

      .invoice-info p {
        margin: 4px 0;
        font-size: 0.875rem;
        color: var(--gray-600);
      }

      .preview-client {
        margin-bottom: 30px;
        padding: 20px;
        background: var(--gray-50);
        border-radius: 8px;
      }

      .preview-client h3 {
        margin: 0 0 8px 0;
        font-size: 0.75rem;
        text-transform: uppercase;
        color: var(--gray-500);
        letter-spacing: 1px;
      }

      .preview-client p {
        margin: 4px 0;
        color: var(--gray-700);
      }

      .preview-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 30px;
      }

      .preview-table th {
        background: var(--gray-100);
        padding: 12px;
        text-align: left;
        font-size: 0.75rem;
        text-transform: uppercase;
        color: var(--gray-600);
        border-bottom: 2px solid var(--gray-200);
      }

      .preview-table th:last-child,
      .preview-table td:last-child {
        text-align: right;
      }

      .preview-table td {
        padding: 12px;
        border-bottom: 1px solid var(--gray-100);
        color: var(--gray-700);
      }

      .preview-totals {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 8px;
        margin-bottom: 30px;
      }

      .total-line {
        display: flex;
        justify-content: space-between;
        width: 250px;
        padding: 8px 0;
      }

      .total-line span {
        color: var(--gray-600);
      }

      .total-line strong {
        color: var(--gray-800);
      }

      .total-ttc-preview {
        border-top: 2px solid var(--gray-200);
        padding-top: 12px;
        margin-top: 8px;
      }

      .total-ttc-preview span,
      .total-ttc-preview strong {
        font-size: 1.125rem;
        color: var(--primary-600);
      }

      .preview-footer,
      .preview-notes {
        margin-top: 20px;
        padding-top: 20px;
        border-top: 1px solid var(--gray-200);
      }

      .preview-footer h4,
      .preview-notes h4 {
        margin: 0 0 8px 0;
        font-size: 0.875rem;
        color: var(--gray-700);
      }

      .preview-footer p,
      .preview-notes p {
        margin: 0;
        font-size: 0.875rem;
        color: var(--gray-600);
        white-space: pre-line;
      }
    `,
  ],
})
export class InvoicesComponent implements OnInit {
  private invoiceService = inject(InvoiceService);
  private companyService = inject(CompanyService);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  invoices = signal<Invoice[]>([]);
  loading = signal<boolean>(true);

  // Preview dialog
  showPreviewDialog = false;
  selectedInvoice: Invoice | null = null;

  ngOnInit(): void {
    this.loadInvoices();
  }

  loadInvoices(): void {
    this.loading.set(true);
    const company = this.companyService.getCurrentCompanyFromStorage();

    if (!company || !company.id) {
      console.error('Aucune entreprise trouvée');
      this.loading.set(false);
      return;
    }

    this.invoiceService.getInvoicesByCompanyId(company.id).subscribe({
      next: (invoices) => {
        this.invoices.set(invoices);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des factures:', error);
        this.loading.set(false);
        this.invoices.set([]);
      },
    });
  }

  getStatusLabel(status: InvoiceStatus): string {
    switch (status) {
      case 'Draft':
        return 'Brouillon';
      case 'Finalized':
        return 'Finalisée';
      case 'Paid':
        return 'Payée';
      default:
        return status;
    }
  }

  formatClientAddress(client: Client | undefined): string {
    if (!client) return '';
    const parts = [client.street, client.postal_code, client.city].filter((part) => part);
    return parts.join(', ');
  }

  getStatusSeverity(
    status: string
  ): 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast' | undefined {
    switch (status) {
      case 'Paid':
        return 'success';
      case 'Finalized':
        return 'info';
      case 'Draft':
        return 'warn';
      default:
        return 'secondary';
    }
  }

  createInvoice(): void {
    this.router.navigate(['/invoices/new']);
  }

  /**
   * Ouvre le dialogue de prévisualisation de la facture
   */
  openPreview(invoice: Invoice): void {
    // Si la facture n'a pas tous les détails (items), on la charge d'abord
    if (!invoice.items || invoice.items.length === 0) {
      this.invoiceService.getInvoiceById(invoice.id).subscribe({
        next: (fullInvoice) => {
          this.selectedInvoice = fullInvoice;
          this.showPreviewDialog = true;
        },
        error: (err) => {
          console.error('Erreur chargement facture:', err);
          // Fallback: afficher avec les données disponibles
          this.selectedInvoice = invoice;
          this.showPreviewDialog = true;
        },
      });
    } else {
      this.selectedInvoice = invoice;
      this.showPreviewDialog = true;
    }
  }

  viewInvoice(invoice: Invoice): void {
    this.router.navigate(['/invoices', invoice.id]);
  }

  editInvoice(invoice: Invoice): void {
    this.router.navigate(['/invoices', invoice.id]);
  }

  duplicateInvoice(invoice: Invoice): void {
    this.invoiceService.duplicateInvoice(invoice.id).subscribe({
      next: (newInvoice) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: 'Facture dupliquée avec succès',
        });
        this.router.navigate(['/invoices', newInvoice.id]);
      },
      error: (err) => {
        console.error('Erreur duplication:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de dupliquer la facture',
        });
      },
    });
  }

  downloadPdf(invoice: Invoice): void {
    this.invoiceService.downloadPdf(invoice.id, invoice.invoiceNumber);
    this.messageService.add({
      severity: 'info',
      summary: 'Téléchargement',
      detail: 'Le PDF est en cours de génération...',
    });
  }

  confirmDelete(invoice: Invoice): void {
    this.confirmationService.confirm({
      message: `Êtes-vous sûr de vouloir supprimer cette facture ?`,
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Supprimer',
      rejectLabel: 'Annuler',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.deleteInvoice(invoice);
      },
    });
  }

  private deleteInvoice(invoice: Invoice): void {
    this.invoiceService.deleteInvoice(invoice.id).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: 'Facture supprimée',
        });
        this.loadInvoices();
      },
      error: (err) => {
        console.error('Erreur suppression:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: err.error?.message || 'Impossible de supprimer la facture',
        });
      },
    });
  }
}
