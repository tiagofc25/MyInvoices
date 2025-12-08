import { Injectable } from '@nestjs/common';
import { CreateInvoiceArticleDto } from './dto/create-invoice-article.dto';
import { UpdateInvoiceArticleDto } from './dto/update-invoice-article.dto';

@Injectable()
export class InvoiceArticleService {
  create(createInvoiceArticleDto: CreateInvoiceArticleDto) {
    return 'This action adds a new invoiceArticle';
  }

  findAll() {
    return `This action returns all invoiceArticle`;
  }

  findOne(id: number) {
    return `This action returns a #${id} invoiceArticle`;
  }

  update(id: number, updateInvoiceArticleDto: UpdateInvoiceArticleDto) {
    return `This action updates a #${id} invoiceArticle`;
  }

  remove(id: number) {
    return `This action removes a #${id} invoiceArticle`;
  }
}
