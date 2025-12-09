import { Company } from 'src/company/entities/company.entity';
import { PaymentMethod } from 'src/payment-method/entities/payment-method.entity';
import { Invoice } from 'src/invoice/entities/invoice.entity';
export declare class Client {
    id: number;
    company_id: number;
    name: string;
    company_registration_number: string;
    tva_number: string;
    street_number: string;
    street: string;
    postal_code: string;
    city: string;
    country: string;
    email: string;
    phone_number: string;
    logo_url: string;
    activity_category: string;
    default_payment_terms: number;
    default_payment_method_id: number;
    notes: string;
    created_at: Date;
    updated_at: Date;
    company: Company;
    default_payment_method: PaymentMethod;
    invoices: Invoice[];
}
