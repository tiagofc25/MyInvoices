import { PartialType } from '@nestjs/swagger';
import { CreateInvoiceArticleDto } from './create-invoice-article.dto';

export class UpdateInvoiceArticleDto extends PartialType(CreateInvoiceArticleDto) {}
