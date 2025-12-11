import { Client } from "./client.model";

export type InvoiceStatus = 'Draft' | 'Finalized' | 'Paid';

export interface InvoiceItem {
  id: string;
  productId?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalHT: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientId: string;
  client?: Client;
  issueDate: Date;
  dueDate: Date;
  items: InvoiceItem[];
  totalHT: number;
  totalVAT: number;
  totalTTC: number;
  status: InvoiceStatus;
  createdAt: Date;
}