import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { InvoiceArticleService } from './invoice-article.service';
import { CreateInvoiceArticleDto } from './dto/create-invoice-article.dto';
import { UpdateInvoiceArticleDto } from './dto/update-invoice-article.dto';

@Controller('invoice-article')
export class InvoiceArticleController {
  constructor(private readonly invoiceArticleService: InvoiceArticleService) {}

  @Post()
  create(@Body() createInvoiceArticleDto: CreateInvoiceArticleDto) {
    return this.invoiceArticleService.create(createInvoiceArticleDto);
  }

  @Get()
  findAll() {
    return this.invoiceArticleService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.invoiceArticleService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateInvoiceArticleDto: UpdateInvoiceArticleDto) {
    return this.invoiceArticleService.update(+id, updateInvoiceArticleDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.invoiceArticleService.remove(+id);
  }
}
