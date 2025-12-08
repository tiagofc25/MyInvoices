import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { InvoiceSequenceService } from './invoice-sequence.service';
import { CreateInvoiceSequenceDto } from './dto/create-invoice-sequence.dto';
import { UpdateInvoiceSequenceDto } from './dto/update-invoice-sequence.dto';

@Controller('invoice-sequence')
export class InvoiceSequenceController {
  constructor(private readonly invoiceSequenceService: InvoiceSequenceService) {}

  @Post()
  create(@Body() createInvoiceSequenceDto: CreateInvoiceSequenceDto) {
    return this.invoiceSequenceService.create(createInvoiceSequenceDto);
  }

  @Get()
  findAll() {
    return this.invoiceSequenceService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.invoiceSequenceService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateInvoiceSequenceDto: UpdateInvoiceSequenceDto) {
    return this.invoiceSequenceService.update(+id, updateInvoiceSequenceDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.invoiceSequenceService.remove(+id);
  }
}
