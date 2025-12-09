import { Company } from 'src/company/entities/company.entity';
export declare class InvoiceSequence {
    id: number;
    company_id: number;
    year: number;
    prefix: string;
    last_number: number;
    format: string;
    created_at: Date;
    updated_at: Date;
    company: Company;
}
