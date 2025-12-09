import { Company } from 'src/company/entities/company.entity';
import { Client } from 'src/client/entities/client.entity';
import { PaymentMethod } from 'src/payment-method/entities/payment-method.entity';
import { InvoiceArticle } from 'src/invoice-article/entities/invoice-article.entity';
export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
export declare class Invoice {
    id: number;
    company_id: number;
    client_id: number;
    invoice_number: string;
    invoice_date: Date;
    due_date: Date;
    status: InvoiceStatus;
    subtotal_ht: number;
    total_tva: number;
    total_ttc: number;
    currency: string;
    payment_method_id: number;
    payment_conditions: string;
    notes: string;
    paid_at: Date;
    created_at: Date;
    updated_at: Date;
    company: Company;
    client: Client;
    payment_method: PaymentMethod;
    invoice_articles: InvoiceArticle[];
}
