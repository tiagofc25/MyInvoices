import { Company } from 'src/company/entities/company.entity';
import { InvoiceArticle } from 'src/invoice-article/entities/invoice-article.entity';
export declare class Article {
    id: number;
    company_id: number;
    name: string;
    description: string;
    default_unit_price_ht: number;
    default_tva_rate: number;
    unit: string;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
    company: Company;
    invoice_articles: InvoiceArticle[];
}
