import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Invoice, InvoiceStatus } from '../models/invoice.model';
import { environment } from '../config/environment.config';

export interface ApiInvoice {
  id: number;
  company_id: number;
  client_id: number;
  invoice_number: string;
  invoice_date: string;
  due_date: string;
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
  };
}

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  private apiUrl = `${environment.apiUrl}/invoices`;

  constructor(private http: HttpClient) {}

  getInvoices(): Observable<Invoice[]> {
    return this.http.get<ApiInvoice[]>(this.apiUrl).pipe(
      map(invoices => invoices.map(inv => this.mapApiToInvoice(inv)))
    );
  }

  getInvoiceById(id: string): Observable<Invoice> {
    return this.http.get<ApiInvoice>(`${this.apiUrl}/${id}`).pipe(
      map(inv => this.mapApiToInvoice(inv))
    );
  }

  addInvoice(invoice: Partial<Invoice>): Observable<Invoice> {
    const apiInvoice = this.mapInvoiceToApi(invoice);
    return this.http.post<ApiInvoice>(this.apiUrl, apiInvoice).pipe(
      map(inv => this.mapApiToInvoice(inv))
    );
  }

  updateInvoice(id: string, invoice: Partial<Invoice>): Observable<Invoice> {
    const apiInvoice = this.mapInvoiceToApi(invoice);
    return this.http.patch<ApiInvoice>(`${this.apiUrl}/${id}`, apiInvoice).pipe(
      map(inv => this.mapApiToInvoice(inv))
    );
  }

  deleteInvoice(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  updateInvoiceStatus(id: string, status: InvoiceStatus): Observable<Invoice> {
    return this.updateInvoice(id, { status });
  }

  private mapApiToInvoice(api: ApiInvoice): Invoice {
    return {
      id: api.id.toString(),
      invoiceNumber: api.invoice_number,
      clientId: api.client_id.toString(),
      client: api.client ? {
        id: api.client.id.toString(),
        companyName: api.client.name,
        siret: '',
        vatNumber: '',
        address: '',
        email: api.client.email || '',
        phone: '',
        createdAt: new Date()
      } : undefined,
      issueDate: new Date(api.invoice_date),
      dueDate: new Date(api.due_date),
      items: [],
      totalHT: api.subtotal_ht,
      totalVAT: api.total_tva,
      totalTTC: api.total_ttc,
      status: this.mapStatus(api.status),
      createdAt: new Date(api.created_at)
    };
  }

  private mapInvoiceToApi(invoice: Partial<Invoice>): Partial<ApiInvoice> {
    return {
      client_id: invoice.clientId ? parseInt(invoice.clientId) : undefined,
      invoice_date: invoice.issueDate?.toISOString().split('T')[0],
      due_date: invoice.dueDate?.toISOString().split('T')[0],
      subtotal_ht: invoice.totalHT,
      total_tva: invoice.totalVAT,
      total_ttc: invoice.totalTTC,
      status: invoice.status?.toLowerCase()
    };
  }

  private mapStatus(status: string): InvoiceStatus {
    switch (status?.toLowerCase()) {
      case 'paid': return 'Paid';
      case 'finalized': return 'Finalized';
      case 'pending': return 'Finalized';
      default: return 'Draft';
    }
  }
}