import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, BehaviorSubject, tap, of } from 'rxjs';
import { Invoice, InvoiceStatus, InvoiceItem } from '../models/invoice.model';
import { environment } from '../config/environment.config';
import { CompanyService } from './company.service';

export interface ApiInvoiceItem {
  id: number;
  invoice_id: number;
  article_id?: number | null;
  description: string;
  quantity: number;
  unit_price_ht: number;
  tva_rate: number;
  unit?: string;
  article?: {
    id: number;
    name: string;
    description?: string;
    default_unit_price_ht?: number;
    default_tva_rate?: number;
  };
}

export interface ApiInvoice {
  id: number;
  company_id: number;
  client_id: number;
  invoice_number: string | null;
  invoice_date: string;
  due_date: string | null;
  status: string;
  subtotal_ht: number;
  total_tva: number;
  total_ttc: number;
  currency: string;
  payment_method_id?: number;
  payment_conditions?: string;
  notes?: string;
  paid_at?: string;
  created_at: string;
  updated_at: string;
  client?: {
    id: number;
    name: string;
    email?: string;
    street?: string;
    postal_code?: string;
    city?: string;
    tva_number?: string;
  };
  invoice_articles?: ApiInvoiceItem[];
}

export interface CreateInvoiceItemDto {
  article_id?: number;
  description: string;
  quantity: number;
  unit_price_ht: number;
  tva_rate: number;
  unit?: string;
}

export interface CreateInvoiceDto {
  client_id: number;
  invoice_date: string;
  due_date?: string;
  currency?: string;
  payment_method_id?: number;
  payment_conditions?: string;
  notes?: string;
  items?: CreateInvoiceItemDto[];
}

export interface UpdateInvoiceDto extends Partial<CreateInvoiceDto> {
  status?: string;
}

@Injectable({
  providedIn: 'root',
})
export class InvoiceService {
  private apiUrl = `${environment.apiUrl}/invoices`;
  private companyService = inject(CompanyService);

  private invoicesSubject = new BehaviorSubject<Invoice[]>([]);
  public invoices$ = this.invoicesSubject.asObservable();

  constructor(private http: HttpClient) {}

  // ============ READ Operations ============

  /**
   * Récupère toutes les factures (sans filtre)
   * @deprecated Utilisez getCurrentCompanyInvoices() à la place
   */
  getInvoices(): Observable<Invoice[]> {
    return this.http.get<ApiInvoice[]>(this.apiUrl).pipe(
      map((invoices) => invoices.map((inv) => this.mapApiToInvoice(inv))),
      tap((invoices) => this.invoicesSubject.next(invoices))
    );
  }

  /**
   * Récupère les factures de la compagnie courante
   * @returns Observable<Invoice[]> - Liste des factures
   */
  getCurrentCompanyInvoices(): Observable<Invoice[]> {
    const company = this.companyService.getCurrentCompanyFromStorage();
    if (!company || !company.id) {
      console.error('Aucune compagnie sélectionnée');
      return of([]);
    }
    return this.getInvoicesByCompanyId(company.id);
  }

  /**
   * Récupère les factures d'une compagnie spécifique
   * @param companyId - L'ID de la compagnie
   * @returns Observable<Invoice[]> - Liste des factures
   */
  getInvoicesByCompanyId(companyId: number): Observable<Invoice[]> {
    return this.http.get<ApiInvoice[]>(`${this.apiUrl}/company/${companyId}`).pipe(
      map((invoices) => invoices.map((inv) => this.mapApiToInvoice(inv))),
      tap((invoices) => this.invoicesSubject.next(invoices))
    );
  }

  getInvoiceById(id: string): Observable<Invoice> {
    return this.http
      .get<ApiInvoice>(`${this.apiUrl}/${id}`)
      .pipe(map((inv) => this.mapApiToInvoice(inv)));
  }

  getInvoicesByCompany(companyId: string): Observable<Invoice[]> {
    return this.http
      .get<ApiInvoice[]>(`${this.apiUrl}/company/${companyId}`)
      .pipe(map((invoices) => invoices.map((inv) => this.mapApiToInvoice(inv))));
  }

  // ============ CREATE Operations ============

  createInvoice(invoice: CreateInvoiceDto): Observable<Invoice> {
    return this.http
      .post<ApiInvoice>(this.apiUrl, invoice)
      .pipe(map((inv) => this.mapApiToInvoice(inv)));
  }

  addInvoice(invoice: Partial<Invoice>): Observable<Invoice> {
    const apiInvoice = this.mapInvoiceToApi(invoice);
    return this.http
      .post<ApiInvoice>(this.apiUrl, apiInvoice)
      .pipe(map((inv) => this.mapApiToInvoice(inv)));
  }

  // ============ UPDATE Operations ============

  updateInvoice(id: string, invoice: Partial<Invoice>): Observable<Invoice> {
    const apiInvoice = this.mapInvoiceToApi(invoice);
    return this.http
      .patch<ApiInvoice>(`${this.apiUrl}/${id}`, apiInvoice)
      .pipe(map((inv) => this.mapApiToInvoice(inv)));
  }

  updateInvoiceStatus(id: string, status: InvoiceStatus): Observable<Invoice> {
    return this.updateInvoice(id, { status });
  }

  // ============ DELETE Operations ============

  deleteInvoice(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // ============ WORKFLOW Operations ============

  /**
   * Finalize a draft invoice - assigns invoice number and changes status
   */
  finalizeInvoice(id: string): Observable<Invoice> {
    return this.http
      .post<ApiInvoice>(`${this.apiUrl}/${id}/finalize`, {})
      .pipe(map((inv) => this.mapApiToInvoice(inv)));
  }

  /**
   * Mark invoice as sent (for email sending workflow)
   */
  markAsSent(id: string): Observable<Invoice> {
    return this.http
      .post<ApiInvoice>(`${this.apiUrl}/${id}/send`, {})
      .pipe(map((inv) => this.mapApiToInvoice(inv)));
  }

  /**
   * Mark invoice as paid
   */
  markAsPaid(id: string): Observable<Invoice> {
    return this.http
      .post<ApiInvoice>(`${this.apiUrl}/${id}/pay`, {})
      .pipe(map((inv) => this.mapApiToInvoice(inv)));
  }

  /**
   * Duplicate an existing invoice (creates new draft)
   */
  duplicateInvoice(id: string): Observable<Invoice> {
    return this.http
      .post<ApiInvoice>(`${this.apiUrl}/${id}/duplicate`, {})
      .pipe(map((inv) => this.mapApiToInvoice(inv)));
  }

  // ============ PDF Generation ============

  /**
   * Generate and download Factur-X PDF for an invoice (PDF/A-3 with embedded XML)
   */
  generatePdf(id: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/facturx`, {
      responseType: 'blob',
      headers: {
        Accept: 'application/pdf',
      },
    });
  }

  /**
   * Download Factur-X PDF and trigger browser download
   */
  downloadPdf(id: string, invoiceNumber: string): void {
    this.generatePdf(id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = invoiceNumber
          ? `facturx-${invoiceNumber}.pdf`
          : `facturx-brouillon-${id}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Error downloading PDF:', err);
        // Fallback: ouvrir le preview HTML dans un nouvel onglet
        this.openPreview(id);
      },
    });
  }

  /**
   * Open invoice preview in a new tab (HTML version for printing)
   */
  openPreview(id: string): void {
    const previewUrl = `${this.apiUrl}/${id}/preview`;
    window.open(previewUrl, '_blank');
  }

  /**
   * Print invoice directly (opens preview and triggers print dialog)
   */
  printInvoice(id: string): void {
    this.openPreview(id);
  }

  // ============ Email Operations ============

  /**
   * Send invoice by email to client
   */
  sendByEmail(id: string, email?: string, message?: string): Observable<{ success: boolean }> {
    return this.http.post<{ success: boolean }>(`${this.apiUrl}/${id}/email`, {
      email,
      message,
    });
  }

  // ============ Mapping Functions ============

  private mapApiToInvoice(api: ApiInvoice): Invoice {
    return {
      id: api.id.toString(),
      invoiceNumber: api.invoice_number || '',
      clientId: api.client_id.toString(),
      client: api.client
        ? {
            id: api.client.id.toString(),
            company_id: api.company_id,
            name: api.client.name,
            company_registration_number: '',
            tva_number: api.client.tva_number || null,
            street: api.client.street || null,
            postal_code: api.client.postal_code || null,
            city: api.client.city || null,
            email: api.client.email || null,
            phone_number: null,
            archived: false,
            created_at: new Date(),
          }
        : undefined,
      issueDate: new Date(api.invoice_date),
      dueDate: api.due_date ? new Date(api.due_date) : undefined,
      items: this.mapApiItemsToItems(api.invoice_articles || []),
      totalHT: parseFloat(api.subtotal_ht?.toString() || '0'),
      totalVAT: parseFloat(api.total_tva?.toString() || '0'),
      totalTTC: parseFloat(api.total_ttc?.toString() || '0'),
      status: this.mapStatus(api.status),
      currency: api.currency,
      paymentConditions: api.payment_conditions,
      notes: api.notes,
      createdAt: new Date(api.created_at),
    };
  }

  private mapApiItemsToItems(apiItems: ApiInvoiceItem[]): InvoiceItem[] {
    return apiItems.map((item) => ({
      id: item.id.toString(),
      productId: item.article_id?.toString(),
      description: item.description || item.article?.name || '',
      quantity: parseFloat(item.quantity?.toString() || '0'),
      unitPrice: parseFloat(
        item.unit_price_ht?.toString() || item.article?.default_unit_price_ht?.toString() || '0'
      ),
      vatRate: parseFloat(
        item.tva_rate?.toString() || item.article?.default_tva_rate?.toString() || '20'
      ),
      totalHT:
        parseFloat(item.quantity?.toString() || '0') *
        parseFloat(item.unit_price_ht?.toString() || '0'),
    }));
  }

  private mapInvoiceToApi(invoice: Partial<Invoice>): Partial<CreateInvoiceDto> {
    const dto: Partial<CreateInvoiceDto> = {};

    if (invoice.clientId) dto.client_id = parseInt(invoice.clientId);
    if (invoice.issueDate) dto.invoice_date = invoice.issueDate.toISOString().split('T')[0];
    if (invoice.dueDate) dto.due_date = invoice.dueDate.toISOString().split('T')[0];
    if (invoice.currency) dto.currency = invoice.currency;
    if (invoice.paymentConditions) dto.payment_conditions = invoice.paymentConditions;
    if (invoice.notes) dto.notes = invoice.notes;

    if (invoice.items && invoice.items.length > 0) {
      dto.items = invoice.items.map((item) => ({
        article_id: item.productId ? parseInt(item.productId) : undefined,
        description: item.description,
        quantity: item.quantity,
        unit_price_ht: item.unitPrice,
        tva_rate: item.vatRate,
      }));
    }

    return dto;
  }

  private mapStatus(status: string): InvoiceStatus {
    switch (status?.toLowerCase()) {
      case 'paid':
        return 'Paid';
      case 'finalized':
      case 'sent':
        return 'Finalized';
      case 'pending':
        return 'Finalized';
      default:
        return 'Draft';
    }
  }
}
