import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InvoiceService } from './invoice.service';
import { InvoiceController } from './invoice.controller';
import { Invoice } from './entities/invoice.entity';
import { InvoiceArticle } from '../invoice-article/entities/invoice-article.entity';
import { InvoiceSequence } from '../invoice-sequence/entities/invoice-sequence.entity';
import { PdfGeneratorService } from './pdf-generator.service';

@Module({
  imports: [TypeOrmModule.forFeature([Invoice, InvoiceArticle, InvoiceSequence])],
  controllers: [InvoiceController],
  providers: [InvoiceService, PdfGeneratorService],
  exports: [InvoiceService, PdfGeneratorService],
})
export class InvoiceModule {}
