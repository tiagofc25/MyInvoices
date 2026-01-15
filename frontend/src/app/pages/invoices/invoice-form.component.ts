import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormArray,
  ReactiveFormsModule,
  FormsModule,
  Validators,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { TextareaModule } from 'primeng/textarea';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DialogModule } from 'primeng/dialog';
import { MessageService, ConfirmationService } from 'primeng/api';
import { InvoiceService, CreateInvoiceDto } from '../../services/invoice.service';
import { ClientService } from '../../services/client.service';
import { ArticleService, Article } from '../../services/article.service';
import { Client } from '../../models/client.model';
import { Invoice, InvoiceStatus, InvoiceItem } from '../../models/invoice.model';

// Interface for dropdown options mapped from Article
interface ProductOption {
  id: number;
  name: string;
  description: string | null;
  unitPrice: number;
  vatRate: number;
}

@Component({
  selector: 'app-invoice-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
    SelectModule,
    DatePickerModule,
    TextareaModule,
    CardModule,
    DividerModule,
    ToastModule,
    ConfirmDialogModule,
    DialogModule,
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast position="top-right"></p-toast>
    <p-confirmDialog></p-confirmDialog>

    <!-- Email Dialog -->
    <p-dialog
      header="Envoyer par email"
      [(visible)]="showEmailDialog"
      [modal]="true"
      [style]="{ width: '450px' }"
    >
      <div class="email-dialog-content">
        <div class="form-field">
          <label for="emailTo">Email du destinataire</label>
          <input pInputText id="emailTo" [(ngModel)]="emailTo" [style]="{ width: '100%' }" />
        </div>
        <div class="form-field" style="margin-top: 16px;">
          <label for="emailMessage">Message (optionnel)</label>
          <textarea
            pTextarea
            id="emailMessage"
            [(ngModel)]="emailMessage"
            rows="4"
            [style]="{ width: '100%' }"
          ></textarea>
        </div>
      </div>
      <ng-template pTemplate="footer">
        <button
          pButton
          label="Annuler"
          class="p-button-text"
          (click)="showEmailDialog = false"
        ></button>
        <button
          pButton
          label="Envoyer"
          icon="pi pi-send"
          (click)="sendEmail()"
          [loading]="sendingEmail"
        ></button>
      </ng-template>
    </p-dialog>

    <!-- Preview Dialog -->
    <p-dialog
      header="Prévisualisation de la facture"
      [(visible)]="showPreviewDialog"
      [modal]="true"
      [style]="{ width: '900px', height: '90vh' }"
      [maximizable]="true"
    >
      <div class="preview-container">
        <div class="invoice-preview" *ngIf="showPreviewDialog">
          <!-- Invoice Header -->
          <div class="preview-header">
            <div class="company-info">
              <h2>Ma Société</h2>
              <p>123 Rue Example<br />75001 Paris, France</p>
            </div>
            <div class="invoice-info">
              <h1>FACTURE</h1>
              <p *ngIf="invoice?.invoiceNumber">
                <strong>N°</strong> {{ invoice?.invoiceNumber || 'BROUILLON' }}
              </p>
              <p>
                <strong>Date:</strong>
                {{ invoiceForm.get('invoiceDate')?.value | date : 'dd/MM/yyyy' }}
              </p>
              <p *ngIf="invoiceForm.get('dueDate')?.value">
                <strong>Échéance:</strong>
                {{ invoiceForm.get('dueDate')?.value | date : 'dd/MM/yyyy' }}
              </p>
            </div>
          </div>

          <!-- Client Info -->
          <div class="preview-client">
            <h3>Facturé à:</h3>
            <p>
              <strong>{{ getSelectedClient()?.name || 'Client non sélectionné' }}</strong>
            </p>
            <p>{{ getSelectedClient()?.street }}</p>
            <p *ngIf="getSelectedClient()?.tva_number">
              TVA: {{ getSelectedClient()?.tva_number }}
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
              <tr *ngFor="let item of items.controls; let i = index">
                <td>{{ item.get('description')?.value || 'Sans description' }}</td>
                <td>{{ item.get('quantity')?.value }}</td>
                <td>
                  {{ item.get('unitPrice')?.value | currency : 'EUR' : 'symbol' : '1.2-2' : 'fr' }}
                </td>
                <td>{{ item.get('vatRate')?.value }}%</td>
                <td>{{ getLineTotal(i) | currency : 'EUR' : 'symbol' : '1.2-2' : 'fr' }}</td>
              </tr>
            </tbody>
          </table>

          <!-- Totals -->
          <div class="preview-totals">
            <div class="total-line">
              <span>Total HT</span>
              <strong>{{ totals.totalHT | currency : 'EUR' : 'symbol' : '1.2-2' : 'fr' }}</strong>
            </div>
            <div class="total-line">
              <span>TVA</span>
              <strong>{{ totals.totalVAT | currency : 'EUR' : 'symbol' : '1.2-2' : 'fr' }}</strong>
            </div>
            <div class="total-line total-ttc-preview">
              <span>Total TTC</span>
              <strong>{{ totals.totalTTC | currency : 'EUR' : 'symbol' : '1.2-2' : 'fr' }}</strong>
            </div>
          </div>

          <!-- Payment Conditions -->
          <div class="preview-footer" *ngIf="invoiceForm.get('paymentConditions')?.value">
            <h4>Conditions de paiement</h4>
            <p>{{ invoiceForm.get('paymentConditions')?.value }}</p>
          </div>

          <!-- Notes -->
          <div class="preview-notes" *ngIf="invoiceForm.get('notes')?.value">
            <h4>Notes</h4>
            <p>{{ invoiceForm.get('notes')?.value }}</p>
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
          label="Télécharger PDF"
          icon="pi pi-download"
          (click)="downloadPdf()"
          *ngIf="isEditMode && invoice?.status !== 'Draft'"
        ></button>
      </ng-template>
    </p-dialog>

    <div class="invoice-form-page">
      <!-- Header -->
      <div class="page-header">
        <div class="header-left">
          <button pButton icon="pi pi-arrow-left" class="p-button-text" (click)="goBack()"></button>
          <div>
            <h1 class="page-title">
              {{ isEditMode ? 'Modifier la facture' : 'Nouvelle facture' }}
            </h1>
            <p class="page-subtitle">
              <span *ngIf="invoice?.invoiceNumber">N° {{ invoice!.invoiceNumber }} - </span>
              <span
                *ngIf="invoice?.status"
                [class]="'status-badge status-' + invoice!.status!.toLowerCase()"
              >
                {{ getStatusLabel(invoice!.status!) }}
              </span>
              <span *ngIf="!isEditMode">Créez une nouvelle facture pour votre client</span>
            </p>
          </div>
        </div>
        <div class="header-actions">
          <!-- Actions for Draft invoices -->
          <ng-container *ngIf="!isEditMode || invoice?.status === 'Draft'">
            <button pButton label="Annuler" class="p-button-outlined" (click)="goBack()"></button>
            <button
              pButton
              label="Prévisualiser"
              icon="pi pi-eye"
              class="p-button-outlined"
              (click)="openPreviewDialog()"
            ></button>
            <button
              pButton
              label="Enregistrer"
              icon="pi pi-save"
              class="p-button-secondary"
              (click)="saveAsDraft()"
              [loading]="saving"
            ></button>
            <button
              pButton
              label="Finaliser"
              icon="pi pi-check"
              (click)="saveAndFinalize()"
              [loading]="saving"
              [disabled]="!invoiceForm.valid"
            ></button>
          </ng-container>

          <!-- Actions for Finalized invoices -->
          <ng-container *ngIf="isEditMode && invoice?.status === 'Finalized'">
            <button
              pButton
              label="Télécharger PDF"
              icon="pi pi-file-pdf"
              class="p-button-outlined"
              (click)="downloadPdf()"
            ></button>
            <button
              pButton
              label="Envoyer par email"
              icon="pi pi-envelope"
              class="p-button-secondary"
              (click)="openEmailDialog()"
            ></button>
            <button
              pButton
              label="Marquer comme payée"
              icon="pi pi-check-circle"
              (click)="markAsPaid()"
              [loading]="saving"
            ></button>
          </ng-container>

          <!-- Actions for Paid invoices -->
          <ng-container *ngIf="isEditMode && invoice?.status === 'Paid'">
            <button
              pButton
              label="Télécharger PDF"
              icon="pi pi-file-pdf"
              class="p-button-outlined"
              (click)="downloadPdf()"
            ></button>
          </ng-container>

          <!-- Common actions for existing invoices -->
          <ng-container *ngIf="isEditMode">
            <button
              pButton
              label="Dupliquer"
              icon="pi pi-copy"
              class="p-button-outlined"
              (click)="duplicateInvoice()"
              [loading]="duplicating"
            ></button>
            <button
              *ngIf="invoice?.status === 'Draft'"
              pButton
              icon="pi pi-trash"
              class="p-button-danger p-button-outlined"
              (click)="confirmDelete()"
            ></button>
          </ng-container>
        </div>
      </div>

      <form [formGroup]="invoiceForm" class="form-container">
        <div class="form-grid">
          <!-- Left Column - Invoice Details -->
          <div class="form-section">
            <p-card>
              <ng-template pTemplate="header">
                <div class="card-header">
                  <i class="pi pi-file-edit"></i>
                  <h3>Informations de la facture</h3>
                </div>
              </ng-template>

              <div class="form-fields">
                <!-- Client Selection -->
                <div class="form-field">
                  <label for="client">Client *</label>
                  <p-select
                    id="client"
                    formControlName="clientId"
                    [options]="clients"
                    optionLabel="name"
                    optionValue="id"
                    placeholder="Sélectionnez un client"
                    [style]="{ width: '100%' }"
                    [filter]="true"
                    filterPlaceholder="Rechercher..."
                    [disabled]="isReadOnly"
                  ></p-select>
                  <small *ngIf="isFieldInvalid('clientId')" class="error-message">
                    Client requis
                  </small>
                </div>

                <!-- Invoice Date -->
                <div class="form-row">
                  <div class="form-field">
                    <label for="invoiceDate">Date de facturation *</label>
                    <p-datepicker
                      id="invoiceDate"
                      formControlName="invoiceDate"
                      dateFormat="dd/mm/yy"
                      [showIcon]="true"
                      [style]="{ width: '100%' }"
                      [disabled]="isReadOnly"
                    ></p-datepicker>
                    <small *ngIf="isFieldInvalid('invoiceDate')" class="error-message">
                      Date requise
                    </small>
                  </div>

                  <div class="form-field">
                    <label for="dueDate">Date d'échéance</label>
                    <p-datepicker
                      id="dueDate"
                      formControlName="dueDate"
                      dateFormat="dd/mm/yy"
                      [showIcon]="true"
                      [style]="{ width: '100%' }"
                      [minDate]="invoiceForm.get('invoiceDate')?.value"
                      [disabled]="isReadOnly"
                    ></p-datepicker>
                  </div>
                </div>

                <!-- Payment Conditions -->
                <div class="form-field">
                  <label for="paymentConditions">Conditions de paiement</label>
                  <textarea
                    pTextarea
                    id="paymentConditions"
                    formControlName="paymentConditions"
                    rows="2"
                    placeholder="Ex: Paiement à 30 jours"
                    [style]="{ width: '100%' }"
                    [readonly]="isReadOnly"
                  ></textarea>
                </div>

                <!-- Notes -->
                <div class="form-field">
                  <label for="notes">Notes</label>
                  <textarea
                    pTextarea
                    id="notes"
                    formControlName="notes"
                    rows="3"
                    placeholder="Notes ou commentaires..."
                    [style]="{ width: '100%' }"
                    [readonly]="isReadOnly"
                  ></textarea>
                </div>
              </div>
            </p-card>
          </div>

          <!-- Right Column - Invoice Lines -->
          <div class="form-section lines-section">
            <p-card>
              <ng-template pTemplate="header">
                <div class="card-header">
                  <i class="pi pi-list"></i>
                  <h3>Prestations / Articles</h3>
                </div>
              </ng-template>

              <div class="invoice-lines" formArrayName="items">
                <!-- Lines Header -->
                <div class="lines-header">
                  <span class="col-product">Produit</span>
                  <span class="col-description">Description</span>
                  <span class="col-quantity">Qté</span>
                  <span class="col-price">Prix unit. HT</span>
                  <span class="col-vat">TVA %</span>
                  <span class="col-total">Total HT</span>
                  <span class="col-actions"></span>
                </div>

                <!-- Lines -->
                <div
                  *ngFor="let item of items.controls; let i = index"
                  [formGroupName]="i"
                  class="line-row"
                >
                  <div class="col-product">
                    <p-select
                      formControlName="productId"
                      [options]="products"
                      optionLabel="name"
                      optionValue="id"
                      placeholder="Sélectionner..."
                      [filter]="true"
                      filterPlaceholder="Rechercher..."
                      [showClear]="true"
                      (onChange)="onProductSelect($event, i)"
                      [disabled]="isReadOnly"
                    ></p-select>
                  </div>
                  <div class="col-description">
                    <input
                      pInputText
                      formControlName="description"
                      placeholder="Description de la prestation"
                      [readonly]="isReadOnly"
                    />
                  </div>
                  <div class="col-quantity">
                    <p-inputNumber
                      formControlName="quantity"
                      [min]="1"
                      [showButtons]="true"
                      (onInput)="calculateLineTotal(i)"
                      [disabled]="isReadOnly"
                    ></p-inputNumber>
                  </div>
                  <div class="col-price">
                    <p-inputNumber
                      formControlName="unitPrice"
                      mode="currency"
                      currency="EUR"
                      locale="fr-FR"
                      (onInput)="calculateLineTotal(i)"
                      [disabled]="isReadOnly"
                    ></p-inputNumber>
                  </div>
                  <div class="col-vat">
                    <p-select
                      formControlName="vatRate"
                      [options]="vatRates"
                      (onChange)="calculateLineTotal(i)"
                      [disabled]="isReadOnly"
                    ></p-select>
                  </div>
                  <div class="col-total">
                    <strong>{{
                      getLineTotal(i) | currency : 'EUR' : 'symbol' : '1.2-2' : 'fr'
                    }}</strong>
                  </div>
                  <div class="col-actions">
                    <button
                      *ngIf="!isReadOnly"
                      pButton
                      icon="pi pi-trash"
                      class="p-button-text p-button-danger p-button-sm"
                      (click)="removeLine(i)"
                      [disabled]="items.length === 1"
                    ></button>
                  </div>
                </div>

                <!-- Add Line Button -->
                <button
                  *ngIf="!isReadOnly"
                  pButton
                  label="Ajouter une prestation"
                  icon="pi pi-plus"
                  class="p-button-text add-line-btn"
                  (click)="addLine()"
                ></button>
              </div>

              <p-divider></p-divider>

              <!-- Totals -->
              <div class="totals-section">
                <div class="total-row">
                  <span>Total HT</span>
                  <strong>{{
                    totals.totalHT | currency : 'EUR' : 'symbol' : '1.2-2' : 'fr'
                  }}</strong>
                </div>
                <div class="total-row">
                  <span>TVA</span>
                  <strong>{{
                    totals.totalVAT | currency : 'EUR' : 'symbol' : '1.2-2' : 'fr'
                  }}</strong>
                </div>
                <p-divider></p-divider>
                <div class="total-row total-ttc">
                  <span>Total TTC</span>
                  <strong>{{
                    totals.totalTTC | currency : 'EUR' : 'symbol' : '1.2-2' : 'fr'
                  }}</strong>
                </div>
              </div>
            </p-card>
          </div>
        </div>
      </form>
    </div>
  `,
  styles: [
    `
      .invoice-form-page {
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
        align-items: center;
        margin-bottom: 24px;
        flex-wrap: wrap;
        gap: 16px;
      }

      .header-left {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .page-title {
        font-size: 1.5rem;
        font-weight: 600;
        color: var(--gray-800);
        margin: 0;
      }

      .page-subtitle {
        font-size: 0.875rem;
        color: var(--gray-500);
        margin: 0;
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .status-badge {
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 0.75rem;
        font-weight: 600;
      }

      .status-draft {
        background-color: #fef3c7;
        color: #92400e;
      }

      .status-finalized {
        background-color: #dbeafe;
        color: #1e40af;
      }

      .status-paid {
        background-color: #d1fae5;
        color: #065f46;
      }

      .header-actions {
        display: flex;
        gap: 12px;
        flex-wrap: wrap;
      }

      .form-container {
        width: 100%;
      }

      .form-grid {
        display: flex;
        flex-direction: column;
        gap: 24px;
      }

      .card-header {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px 20px;
        border-bottom: 1px solid var(--gray-200);
      }

      .card-header i {
        font-size: 1.25rem;
        color: var(--primary-500);
      }

      .card-header h3 {
        margin: 0;
        font-size: 1rem;
        font-weight: 600;
        color: var(--gray-700);
      }

      .form-fields {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .form-field {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .form-field label {
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--gray-700);
      }

      .form-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
      }

      .error-message {
        color: #dc2626;
        font-size: 0.75rem;
      }

      /* Invoice Lines */
      .invoice-lines {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .lines-header {
        display: grid;
        grid-template-columns: 150px 1.5fr 70px 110px 90px 90px 40px;
        gap: 12px;
        padding: 8px 0;
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--gray-500);
        text-transform: uppercase;
        border-bottom: 1px solid var(--gray-200);
      }

      .line-row {
        display: grid;
        grid-template-columns: 150px 1.5fr 70px 110px 90px 90px 40px;
        gap: 12px;
        align-items: center;
        padding: 8px 0;
        border-bottom: 1px solid var(--gray-100);
      }

      .line-row input,
      .line-row p-inputNumber,
      .line-row p-select {
        width: 100%;
      }

      .col-product {
        min-width: 150px;
      }

      .col-total {
        text-align: right;
        color: var(--gray-800);
      }

      .col-actions {
        display: flex;
        justify-content: center;
      }

      .add-line-btn {
        margin-top: 12px;
      }

      /* Totals */
      .totals-section {
        display: flex;
        flex-direction: column;
        gap: 12px;
        max-width: 300px;
        margin-left: auto;
      }

      .total-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.9375rem;
      }

      .total-row span {
        color: var(--gray-600);
      }

      .total-row strong {
        color: var(--gray-800);
      }

      .total-ttc {
        font-size: 1.125rem;
      }

      .total-ttc span,
      .total-ttc strong {
        color: var(--primary-600);
      }

      :host ::ng-deep .p-card .p-card-body {
        padding: 20px;
      }

      :host ::ng-deep .p-card .p-card-content {
        padding: 0;
      }

      .email-dialog-content {
        padding: 16px 0;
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

      @media (max-width: 768px) {
        .lines-header,
        .line-row {
          grid-template-columns: 1fr;
          gap: 8px;
        }

        .lines-header span:not(.col-product):not(.col-description),
        .line-row > div:not(.col-product):not(.col-description) {
          display: none;
        }
      }
    `,
  ],
})
export class InvoiceFormComponent implements OnInit {
  invoiceForm!: FormGroup;
  clients: Client[] = [];
  products: ProductOption[] = [];
  invoice: Invoice | null = null;

  saving = false;
  duplicating = false;
  sendingEmail = false;

  isEditMode = false;
  invoiceId: string | null = null;

  showEmailDialog = false;
  showPreviewDialog = false;
  emailTo = '';
  emailMessage = '';

  currencies = [
    { label: 'Euro (EUR)', value: 'EUR' },
    { label: 'Dollar (USD)', value: 'USD' },
    { label: 'Livre Sterling (GBP)', value: 'GBP' },
  ];

  vatRates = [
    { label: '20%', value: 20 },
    { label: '10%', value: 10 },
    { label: '5.5%', value: 5.5 },
    { label: '2.1%', value: 2.1 },
    { label: '0%', value: 0 },
  ];

  totals = {
    totalHT: 0,
    totalVAT: 0,
    totalTTC: 0,
  };

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private invoiceService: InvoiceService,
    private clientService: ClientService,
    private articleService: ArticleService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.initForm();
    this.loadClients();
    this.loadProducts();

    // Check if we're in edit mode
    this.route.params.subscribe((params) => {
      if (params['id']) {
        this.invoiceId = params['id'];
        this.isEditMode = true;
        this.loadInvoice(this.invoiceId!);
      }
    });

    // Check if duplicating
    this.route.queryParams.subscribe((params) => {
      if (params['duplicate']) {
        this.loadInvoiceForDuplication(params['duplicate']);
      }
    });

    // Force initial change detection
    setTimeout(() => this.cdr.detectChanges(), 0);
  }

  get isReadOnly(): boolean {
    return this.isEditMode && this.invoice?.status !== 'Draft';
  }

  private initForm(): void {
    const today = new Date();
    const dueDate = new Date();
    dueDate.setDate(today.getDate() + 30);

    this.invoiceForm = this.fb.group({
      clientId: ['', Validators.required],
      invoiceDate: [today, Validators.required],
      dueDate: [dueDate],
      currency: ['EUR'],
      paymentConditions: ['Paiement à 30 jours'],
      notes: [''],
      items: this.fb.array([this.createLineItem()]),
    });
  }

  private createLineItem(item?: InvoiceItem): FormGroup {
    return this.fb.group({
      productId: [item?.productId || null],
      description: [item?.description || '', Validators.required],
      quantity: [item?.quantity || 1, [Validators.required, Validators.min(1)]],
      unitPrice: [item?.unitPrice || 0, [Validators.required, Validators.min(0)]],
      vatRate: [item?.vatRate || 20],
    });
  }

  get items(): FormArray {
    return this.invoiceForm.get('items') as FormArray;
  }

  private loadClients(): void {
    this.clientService.getClients(1).subscribe({
      next: (clients) => {
        this.clients = clients;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur chargement clients:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de charger les clients',
        });
      },
    });
  }

  private loadProducts(): void {
    this.articleService.getCurrentCompanyArticles().subscribe({
      next: (articles) => {
        // Map articles from backend to ProductOption format for the dropdown
        this.products = articles
          .filter(article => article.is_active)
          .map(article => ({
            id: article.id,
            name: article.name,
            description: article.description,
            unitPrice: Number(article.default_unit_price_ht) || 0,
            vatRate: Number(article.default_tva_rate) || 20,
          }));
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur chargement produits:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de charger les produits',
        });
      },
    });
  }

  private loadInvoice(id: string): void {
    this.invoiceService.getInvoiceById(id).subscribe({
      next: (invoice) => {
        this.invoice = invoice;
        this.populateForm(invoice);
      },
      error: (err) => {
        console.error('Erreur chargement facture:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de charger la facture',
        });
        this.router.navigate(['/invoices']);
      },
    });
  }

  private loadInvoiceForDuplication(id: string): void {
    this.invoiceService.getInvoiceById(id).subscribe({
      next: (invoice) => {
        // Reset to create mode but with data
        this.isEditMode = false;
        this.invoice = null;
        this.populateForm(invoice);
        this.messageService.add({
          severity: 'info',
          summary: 'Duplication',
          detail: 'Facture dupliquée. Modifiez et enregistrez comme nouvelle facture.',
        });
      },
      error: (err) => {
        console.error('Erreur duplication:', err);
      },
    });
  }

  private populateForm(invoice: Invoice): void {
    this.invoiceForm.patchValue({
      clientId: invoice.clientId,
      invoiceDate: new Date(invoice.issueDate),
      dueDate: invoice.dueDate ? new Date(invoice.dueDate) : null,
      currency: invoice.currency || 'EUR',
      paymentConditions: invoice.paymentConditions || '',
      notes: invoice.notes || '',
    });

    // Clear existing items and add from invoice
    this.items.clear();
    if (invoice.items && invoice.items.length > 0) {
      invoice.items.forEach((item) => {
        this.items.push(this.createLineItem(item));
      });
    } else {
      this.items.push(this.createLineItem());
    }

    this.calculateTotals();

    // Set email for dialog
    if (invoice.client?.email) {
      this.emailTo = invoice.client.email;
    }
  }

  addLine(): void {
    this.items.push(this.createLineItem());
  }

  removeLine(index: number): void {
    if (this.items.length > 1) {
      this.items.removeAt(index);
      this.calculateTotals();
    }
  }

  onProductSelect(event: any, index: number): void {
    const productId = event.value;
    const line = this.items.at(index);

    if (productId) {
      const product = this.products.find((p) => p.id === productId);
      if (product) {
        line.patchValue({
          description: product.description || product.name,
          unitPrice: product.unitPrice,
          vatRate: product.vatRate,
        });
        this.calculateTotals();
      }
    }
  }

  calculateLineTotal(index: number): void {
    setTimeout(() => this.calculateTotals(), 0);
  }

  getLineTotal(index: number): number {
    const line = this.items.at(index);
    const quantity = line.get('quantity')?.value || 0;
    const unitPrice = line.get('unitPrice')?.value || 0;
    return quantity * unitPrice;
  }

  calculateTotals(): void {
    let totalHT = 0;
    let totalVAT = 0;

    this.items.controls.forEach((line) => {
      const quantity = line.get('quantity')?.value || 0;
      const unitPrice = line.get('unitPrice')?.value || 0;
      const vatRate = line.get('vatRate')?.value || 0;

      const lineHT = quantity * unitPrice;
      const lineVAT = lineHT * (vatRate / 100);

      totalHT += lineHT;
      totalVAT += lineVAT;
    });

    this.totals = {
      totalHT: Math.round(totalHT * 100) / 100,
      totalVAT: Math.round(totalVAT * 100) / 100,
      totalTTC: Math.round((totalHT + totalVAT) * 100) / 100,
    };
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.invoiceForm.get(fieldName);
    return field ? field.invalid && field.touched : false;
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

  // ============ SAVE Operations ============

  saveAsDraft(): void {
    this.saveInvoice(false);
  }

  saveAndFinalize(): void {
    if (this.invoiceForm.valid) {
      this.saveInvoice(true);
    } else {
      this.invoiceForm.markAllAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Attention',
        detail: 'Veuillez remplir tous les champs obligatoires',
      });
    }
  }

  private saveInvoice(finalize: boolean): void {
    this.saving = true;
    this.calculateTotals();

    const formValue = this.invoiceForm.value;

    const invoiceData: CreateInvoiceDto = {
      client_id: parseInt(formValue.clientId),
      invoice_date: formValue.invoiceDate.toISOString().split('T')[0],
      due_date: formValue.dueDate?.toISOString().split('T')[0],
      currency: formValue.currency,
      payment_conditions: formValue.paymentConditions,
      notes: formValue.notes,
      items: formValue.items.map((item: any) => ({
        description: item.description,
        quantity: item.quantity,
        unit_price_ht: item.unitPrice,
        tva_rate: item.vatRate,
      })),
    };

    const saveObs = this.isEditMode
      ? this.invoiceService.updateInvoice(this.invoiceId!, {
        clientId: formValue.clientId,
        issueDate: formValue.invoiceDate,
        dueDate: formValue.dueDate,
        currency: formValue.currency,
        paymentConditions: formValue.paymentConditions,
        notes: formValue.notes,
        items: formValue.items.map((item: any) => ({
          id: '',
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          vatRate: item.vatRate,
          totalHT: item.quantity * item.unitPrice,
        })),
      })
      : this.invoiceService.createInvoice(invoiceData);

    saveObs.subscribe({
      next: (invoice) => {
        if (finalize && invoice.status === 'Draft') {
          // Finalize after saving
          this.invoiceService.finalizeInvoice(invoice.id).subscribe({
            next: (finalizedInvoice) => {
              this.saving = false;
              this.messageService.add({
                severity: 'success',
                summary: 'Succès',
                detail: `Facture ${finalizedInvoice.invoiceNumber} finalisée avec succès`,
              });
              setTimeout(() => this.router.navigate(['/invoices']), 1500);
            },
            error: (err) => {
              this.saving = false;
              console.error('Erreur finalisation:', err);
              this.messageService.add({
                severity: 'error',
                summary: 'Erreur',
                detail: 'Erreur lors de la finalisation',
              });
            },
          });
        } else {
          this.saving = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Succès',
            detail: this.isEditMode ? 'Facture mise à jour' : 'Brouillon enregistré',
          });
          if (!this.isEditMode) {
            setTimeout(() => this.router.navigate(['/invoices', invoice.id]), 1500);
          }
        }
      },
      error: (err) => {
        this.saving = false;
        console.error('Erreur sauvegarde:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de sauvegarder la facture',
        });
      },
    });
  }

  // ============ DELETE Operation ============

  confirmDelete(): void {
    this.confirmationService.confirm({
      message: 'Êtes-vous sûr de vouloir supprimer cette facture ?',
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Supprimer',
      rejectLabel: 'Annuler',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.deleteInvoice();
      },
    });
  }

  private deleteInvoice(): void {
    if (!this.invoiceId) return;

    this.invoiceService.deleteInvoice(this.invoiceId).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: 'Facture supprimée',
        });
        setTimeout(() => this.router.navigate(['/invoices']), 1000);
      },
      error: (err) => {
        console.error('Erreur suppression:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de supprimer la facture',
        });
      },
    });
  }

  // ============ WORKFLOW Operations ============

  markAsPaid(): void {
    if (!this.invoiceId) return;

    this.saving = true;
    this.invoiceService.markAsPaid(this.invoiceId).subscribe({
      next: (invoice) => {
        this.saving = false;
        this.invoice = invoice;
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: 'Facture marquée comme payée',
        });
      },
      error: (err) => {
        this.saving = false;
        console.error('Erreur:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de mettre à jour le statut',
        });
      },
    });
  }

  duplicateInvoice(): void {
    if (!this.invoiceId) return;

    this.duplicating = true;
    this.invoiceService.duplicateInvoice(this.invoiceId).subscribe({
      next: (invoice) => {
        this.duplicating = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: 'Facture dupliquée',
        });
        setTimeout(() => this.router.navigate(['/invoices', invoice.id]), 1000);
      },
      error: (err) => {
        this.duplicating = false;
        console.error('Erreur duplication:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de dupliquer la facture',
        });
      },
    });
  }

  // ============ PDF Operations ============

  downloadPdf(): void {
    if (!this.invoiceId || !this.invoice) return;

    this.invoiceService.downloadPdf(this.invoiceId, this.invoice.invoiceNumber);
    this.messageService.add({
      severity: 'info',
      summary: 'Téléchargement',
      detail: 'Le PDF est en cours de génération...',
    });
  }

  // ============ EMAIL Operations ============

  openEmailDialog(): void {
    if (this.invoice?.client?.email) {
      this.emailTo = this.invoice.client.email;
    }
    this.showEmailDialog = true;
  }

  sendEmail(): void {
    if (!this.invoiceId || !this.emailTo) return;

    this.sendingEmail = true;
    this.invoiceService.sendByEmail(this.invoiceId, this.emailTo, this.emailMessage).subscribe({
      next: () => {
        this.sendingEmail = false;
        this.showEmailDialog = false;

        // Mark as sent
        this.invoiceService.markAsSent(this.invoiceId!).subscribe();

        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: `Facture envoyée à ${this.emailTo}`,
        });
      },
      error: (err) => {
        this.sendingEmail = false;
        console.error('Erreur envoi email:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: "Impossible d'envoyer l'email",
        });
      },
    });
  }

  // ============ PREVIEW Operations ============

  openPreviewDialog(): void {
    this.calculateTotals();
    this.showPreviewDialog = true;
  }

  getSelectedClient(): Client | null {
    const clientId = this.invoiceForm.get('clientId')?.value;
    if (!clientId) return null;
    return this.clients.find((c) => c.id === clientId) || null;
  }

  goBack(): void {
    this.router.navigate(['/invoices']);
  }
}
