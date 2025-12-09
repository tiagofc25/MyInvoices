import { Company } from 'src/company/entities/company.entity';
import { Client } from 'src/client/entities/client.entity';
import { Invoice } from 'src/invoice/entities/invoice.entity';
export declare class PaymentMethod {
    id: number;
    company_id: number;
    name: string;
    description: string;
    is_default: boolean;
    created_at: Date;
    updated_at: Date;
    company: Company;
    clients: Client[];
    invoices: Invoice[];
}
