import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { InvoiceService } from './invoice.service';
import { Invoice } from './entities/invoice.entity';

@ApiTags('invoices')
@Controller('invoices')
export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) {}

  @Get()
  @ApiOperation({ summary: 'Get all invoices' })
  @ApiResponse({ status: 200, description: 'Success' })
  async getAllInvoices(): Promise<Invoice[]> {
    return this.invoiceService.getAllInvoices();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get invoice by ID' })
  @ApiResponse({ status: 200, description: 'Success' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async getInvoiceById(@Param('id', ParseIntPipe) id: number): Promise<Invoice | null> {
    return this.invoiceService.getInvoiceById(id);
  }

  @Get('company/:companyId')
  @ApiOperation({ summary: 'Get invoices by company ID' })
  @ApiResponse({ status: 200, description: 'Success' })
  async getInvoicesByCompanyId(@Param('companyId', ParseIntPipe) companyId: number): Promise<Invoice[]> {
    return this.invoiceService.getInvoicesByCompanyId(companyId);
  }
}
