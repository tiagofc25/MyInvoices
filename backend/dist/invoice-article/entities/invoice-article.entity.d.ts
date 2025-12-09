import { Invoice } from 'src/invoice/entities/invoice.entity';
import { Article } from 'src/article/entities/article.entity';
export declare class InvoiceArticle {
    id: number;
    invoice_id: number;
    article_id: number;
    quantity: number;
    invoice: Invoice;
    article: Article;
}
