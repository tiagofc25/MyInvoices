import { InvoiceArticleService } from './invoice-article.service';
import { CreateInvoiceArticleDto } from './dto/create-invoice-article.dto';
import { UpdateInvoiceArticleDto } from './dto/update-invoice-article.dto';
export declare class InvoiceArticleController {
    private readonly invoiceArticleService;
    constructor(invoiceArticleService: InvoiceArticleService);
    create(createInvoiceArticleDto: CreateInvoiceArticleDto): string;
    findAll(): string;
    findOne(id: string): string;
    update(id: string, updateInvoiceArticleDto: UpdateInvoiceArticleDto): string;
    remove(id: string): string;
}
