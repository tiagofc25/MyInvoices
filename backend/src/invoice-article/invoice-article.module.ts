import { Module } from '@nestjs/common';
import { InvoiceArticleService } from './invoice-article.service';
import { InvoiceArticleController } from './invoice-article.controller';

@Module({
  controllers: [InvoiceArticleController],
  providers: [InvoiceArticleService],
})
export class InvoiceArticleModule {}
