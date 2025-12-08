import { Injectable } from '@nestjs/common';

@Injectable()
export class InvoiceService {
  getAllInvoices(): string {
    return 'This will return all invoices';
  }
}
