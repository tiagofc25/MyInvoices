import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
  Res,
  NotFoundException,
} from '@nestjs/common';
import * as express from 'express';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiProduces } from '@nestjs/swagger';
import { InvoiceService } from './invoice.service';
import { PdfGeneratorService } from './pdf-generator.service';
import { FacturXGeneratorService } from './facturx-generator.service';
import { Invoice } from './entities/invoice.entity';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';

@ApiTags('invoices')
@Controller('invoices')
// @UseGuards(AuthGuard)
// @ApiBearerAuth()
export class InvoiceController {
  constructor(
    private readonly invoiceService: InvoiceService,
    private readonly pdfGeneratorService: PdfGeneratorService,
    private readonly facturXGeneratorService: FacturXGeneratorService,
  ) { }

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

  @Post()
  @ApiOperation({ summary: 'Create a new invoice (draft)' })
  @ApiResponse({ status: 201, description: 'Invoice created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async createInvoice(
    @Body() createInvoiceDto: CreateInvoiceDto,
  ): Promise<Invoice> {
    // TODO: Get companyId from authenticated user's context
    const companyId = 1; // Temporary hardcoded value
    return this.invoiceService.createInvoice(companyId, createInvoiceDto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an invoice (draft only)' })
  @ApiResponse({ status: 200, description: 'Invoice updated successfully' })
  @ApiResponse({ status: 400, description: 'Only draft invoices can be modified' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async updateInvoice(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateInvoiceDto: UpdateInvoiceDto,
  ): Promise<Invoice> {
    // TODO: Get companyId from authenticated user's context
    const companyId = 1; // Temporary hardcoded value
    return this.invoiceService.updateInvoice(id, companyId, updateInvoiceDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete an invoice (draft only)' })
  @ApiResponse({ status: 204, description: 'Invoice deleted successfully' })
  @ApiResponse({ status: 400, description: 'Only draft invoices can be deleted' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async deleteInvoice(@Param('id', ParseIntPipe) id: number): Promise<void> {
    // TODO: Get companyId from authenticated user's context
    const companyId = 1; // Temporary hardcoded value
    return this.invoiceService.deleteInvoice(id, companyId);
  }

  @Post(':id/finalize')
  @ApiOperation({ summary: 'Finalize an invoice (assigns invoice number)' })
  @ApiResponse({ status: 200, description: 'Invoice finalized successfully' })
  @ApiResponse({ status: 400, description: 'Only draft invoices can be finalized' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async finalizeInvoice(@Param('id', ParseIntPipe) id: number): Promise<Invoice> {
    // TODO: Get companyId from authenticated user's context
    const companyId = 1; // Temporary hardcoded value
    return this.invoiceService.finalizeInvoice(id, companyId);
  }

  @Post(':id/send')
  @ApiOperation({ summary: 'Mark invoice as sent' })
  @ApiResponse({ status: 200, description: 'Invoice marked as sent' })
  @ApiResponse({ status: 400, description: 'Invoice must be finalized before sending' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async markAsSent(@Param('id', ParseIntPipe) id: number): Promise<Invoice> {
    // TODO: Get companyId from authenticated user's context
    const companyId = 1; // Temporary hardcoded value
    return this.invoiceService.markAsSent(id, companyId);
  }

  @Post(':id/pay')
  @ApiOperation({ summary: 'Mark invoice as paid' })
  @ApiResponse({ status: 200, description: 'Invoice marked as paid' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async markAsPaid(@Param('id', ParseIntPipe) id: number): Promise<Invoice> {
    // TODO: Get companyId from authenticated user's context
    const companyId = 1; // Temporary hardcoded value
    return this.invoiceService.markAsPaid(id, companyId);
  }

  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplicate an invoice (creates a new draft)' })
  @ApiResponse({ status: 201, description: 'Invoice duplicated successfully' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async duplicateInvoice(@Param('id', ParseIntPipe) id: number): Promise<Invoice> {
    // TODO: Get companyId from authenticated user's context
    const companyId = 1; // Temporary hardcoded value
    return this.invoiceService.duplicateInvoice(id, companyId);
  }

  @Get(':id/pdf')
  @ApiOperation({ summary: 'Generate PDF for an invoice' })
  @ApiResponse({ status: 200, description: 'PDF generated successfully' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  @ApiProduces('application/pdf')
  async generatePdf(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: express.Response,
  ): Promise<void> {
    const invoice = await this.invoiceService.getInvoiceById(id);

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    // Générer un vrai PDF avec pdfkit
    const pdfBuffer = await this.pdfGeneratorService.generateInvoicePdf(invoice);

    const filename = invoice.invoice_number
      ? `facture-${invoice.invoice_number}.pdf`
      : `facture-brouillon-${invoice.id}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  }

  @Get(':id/facturx')
  @ApiOperation({ summary: 'Generate Factur-X PDF (PDF/A-3 with embedded XML) for an invoice' })
  @ApiResponse({ status: 200, description: 'Factur-X PDF generated successfully' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  @ApiProduces('application/pdf')
  async generateFacturX(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: express.Response,
  ): Promise<void> {
    const invoice = await this.invoiceService.getInvoiceById(id);

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    // Generate standard PDF first
    const pdfBuffer = await this.pdfGeneratorService.generateInvoicePdf(invoice);

    // Convert to Factur-X (embed XML into PDF/A-3)
    const facturXBuffer = await this.facturXGeneratorService.generateFacturXPdf(pdfBuffer, invoice);

    const filename = invoice.invoice_number
      ? `facturx-${invoice.invoice_number}.pdf`
      : `facturx-brouillon-${invoice.id}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', facturXBuffer.length);
    res.send(facturXBuffer);
  }

  @Get(':id/preview')
  @ApiOperation({ summary: 'Preview invoice as HTML (for printing)' })
  @ApiResponse({ status: 200, description: 'HTML preview generated' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async previewInvoice(
    @Param('id', ParseIntPipe) id: number,
    @Res() res: express.Response,
  ): Promise<void> {
    const invoice = await this.invoiceService.getInvoiceById(id);

    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }

    // Générer le HTML de la facture pour prévisualisation/impression
    const html = this.generateInvoiceHtml(invoice);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  }

  private generateInvoiceHtml(invoice: Invoice): string {
    const items = invoice.invoice_articles || [];
    const itemsHtml = items.map(item => `
      <tr>
        <td>${item.description || ''}</td>
        <td style="text-align: center;">${item.quantity}</td>
        <td style="text-align: right;">${parseFloat(item.unit_price_ht?.toString() || '0').toFixed(2)} €</td>
        <td style="text-align: center;">${item.tva_rate}%</td>
        <td style="text-align: right;">${(parseFloat(item.quantity?.toString() || '0') * parseFloat(item.unit_price_ht?.toString() || '0')).toFixed(2)} €</td>
      </tr>
    `).join('');

    return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Facture ${invoice.invoice_number || 'Brouillon'}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Helvetica Neue', Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; color: #333; }
    .header { display: flex; justify-content: space-between; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 3px solid #10b981; }
    .company-info h1 { color: #10b981; font-size: 24px; margin-bottom: 8px; }
    .company-info p { color: #666; font-size: 14px; line-height: 1.5; }
    .invoice-info { text-align: right; }
    .invoice-info h2 { font-size: 32px; color: #333; letter-spacing: 2px; margin-bottom: 12px; }
    .invoice-info p { font-size: 14px; color: #666; margin: 4px 0; }
    .client-section { background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 30px; }
    .client-section h3 { font-size: 12px; text-transform: uppercase; color: #888; letter-spacing: 1px; margin-bottom: 8px; }
    .client-section p { color: #333; margin: 4px 0; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
    th { background: #f1f5f9; padding: 12px; text-align: left; font-size: 12px; text-transform: uppercase; color: #666; border-bottom: 2px solid #e2e8f0; }
    td { padding: 12px; border-bottom: 1px solid #f1f5f9; }
    .totals { display: flex; flex-direction: column; align-items: flex-end; }
    .total-row { display: flex; justify-content: space-between; width: 250px; padding: 8px 0; }
    .total-row span { color: #666; }
    .total-row strong { color: #333; }
    .total-ttc { border-top: 2px solid #e2e8f0; padding-top: 12px; margin-top: 8px; }
    .total-ttc span, .total-ttc strong { font-size: 18px; color: #10b981; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; }
    .footer h4 { font-size: 14px; color: #333; margin-bottom: 8px; }
    .footer p { font-size: 14px; color: #666; white-space: pre-line; }
    @media print { body { padding: 20px; } .header { border-bottom-color: #10b981 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="company-info">
      <h1>${invoice.company?.name || 'Ma Société'}</h1>
      <p>${invoice.company?.street || ''}<br>${invoice.company?.postal_code || ''} ${invoice.company?.city || ''}, ${invoice.company?.country || 'France'}</p>
      ${invoice.company?.email ? `<p>Email: ${invoice.company.email}</p>` : ''}
      ${invoice.company?.tva_intracom ? `<p>TVA: ${invoice.company.tva_intracom}</p>` : ''}
    </div>
    <div class="invoice-info">
      <h2>FACTURE</h2>
      <p><strong>N°</strong> ${invoice.invoice_number || 'BROUILLON'}</p>
      <p><strong>Date:</strong> ${new Date(invoice.invoice_date).toLocaleDateString('fr-FR')}</p>
      ${invoice.due_date ? `<p><strong>Échéance:</strong> ${new Date(invoice.due_date).toLocaleDateString('fr-FR')}</p>` : ''}
    </div>
  </div>

  <div class="client-section">
    <h3>Facturé à:</h3>
    <p><strong>${invoice.client?.name || 'Client'}</strong></p>
    <p>${invoice.client?.street || ''}</p>
    <p>${invoice.client?.postal_code || ''} ${invoice.client?.city || ''}</p>
    ${invoice.client?.tva_number ? `<p>TVA: ${invoice.client.tva_number}</p>` : ''}
  </div>

  <table>
    <thead>
      <tr>
        <th>Descriptionn</th>
        <th style="text-align: center;">Qté</th>
        <th style="text-align: right;">Prix unit. HT</th>
        <th style="text-align: center;">TVA</th>
        <th style="text-align: right;">Total HT</th>
      </tr>
    </thead>
    <tbody>
      ${itemsHtml}
    </tbody>
  </table>

  <div class="totals">
    <div class="total-row">
      <span>Total HT</span>
      <strong>${parseFloat(invoice.subtotal_ht?.toString() || '0').toFixed(2)} €</strong>
    </div>
    <div class="total-row">
      <span>TVA</span>
      <strong>${parseFloat(invoice.total_tva?.toString() || '0').toFixed(2)} €</strong>
    </div>
    <div class="total-row total-ttc">
      <span>Total TTC</span>
      <strong>${parseFloat(invoice.total_ttc?.toString() || '0').toFixed(2)} €</strong>
    </div>
  </div>

  ${invoice.payment_conditions ? `
  <div class="footer">
    <h4>Conditions de paiement</h4>
    <p>${invoice.payment_conditions}</p>
  </div>
  ` : ''}

  ${invoice.notes ? `
  <div class="footer">
    <h4>Notes</h4>
    <p>${invoice.notes}</p>
  </div>
  ` : ''}

  <script>
    // Ouvrir automatiquement la boîte de dialogue d'impression
    window.onload = function() {
      window.print();
    };
  </script>
</body>
</html>
    `;
  }
}
