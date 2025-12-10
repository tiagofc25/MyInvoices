import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Invoice, InvoiceStatus } from '../models/invoice.model';
import { MockDataService } from './mock-data.services';

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  constructor(private mockData: MockDataService) {}

  getInvoices(): Observable<Invoice[]> {
    return this.mockData.invoices$;
  }

  getInvoiceById(id: string): Invoice | undefined {
    return this.mockData.getInvoices().find(i => i.id === id);
  }

  addInvoice(invoice: Omit<Invoice, 'id' | 'createdAt' | 'invoiceNumber'>): void {
    const invoices = this.mockData.getInvoices();
    const year = new Date().getFullYear();
    const nextNumber = invoices.length + 1;
    const invoiceNumber = `INV-${year}-${String(nextNumber).padStart(3, '0')}`;
    
    const newInvoice: Invoice = {
      ...invoice,
      id: Date.now().toString(),
      invoiceNumber,
      createdAt: new Date()
    };
    this.mockData.updateInvoices([...invoices, newInvoice]);
  }

  updateInvoice(id: string, invoice: Partial<Invoice>): void {
    const invoices = this.mockData.getInvoices();
    const index = invoices.findIndex(i => i.id === id);
    if (index !== -1) {
      invoices[index] = { ...invoices[index], ...invoice };
      this.mockData.updateInvoices([...invoices]);
    }
  }

  deleteInvoice(id: string): void {
    const invoices = this.mockData.getInvoices().filter(i => i.id !== id);
    this.mockData.updateInvoices(invoices);
  }

  updateInvoiceStatus(id: string, status: InvoiceStatus): void {
    this.updateInvoice(id, { status });
  }
}