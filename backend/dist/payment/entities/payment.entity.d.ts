import { Invoice } from 'src/invoice/entities/invoice.entity';
import { PaymentStatus } from 'src/payment-status/entities/payment-status.entity';
export declare class Payment {
    id: number;
    invoice_id: number;
    payment_status_id: number;
    year: number;
    last_number: number;
    format: string;
    created_at: Date;
    updated_at: Date;
    invoice: Invoice;
    payment_status: PaymentStatus;
}
