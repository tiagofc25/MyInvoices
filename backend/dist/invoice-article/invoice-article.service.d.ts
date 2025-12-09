import { CreateInvoiceArticleDto } from './dto/create-invoice-article.dto';
import { UpdateInvoiceArticleDto } from './dto/update-invoice-article.dto';
export declare class InvoiceArticleService {
    create(createInvoiceArticleDto: CreateInvoiceArticleDto): string;
    findAll(): string;
    findOne(id: number): string;
    update(id: number, updateInvoiceArticleDto: UpdateInvoiceArticleDto): string;
    remove(id: number): string;
}
