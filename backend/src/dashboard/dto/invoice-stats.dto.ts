export class InvoiceSummaryDto {
  id: number;
  invoiceNumber: string;
  clientName: string;
  amount: number;
  issueDate: Date;
  status: string;
}

export class InvoiceStatsDto {
  paidInvoicesCount: number;
  paidInvoices: InvoiceSummaryDto[];
  
  pendingInvoicesCount: number;
  pendingInvoices: InvoiceSummaryDto[];
  
  draftInvoicesCount: number;
  draftInvoices: InvoiceSummaryDto[];
  
  monthlyRevenue: number;
  previousMonthRevenue: number;
}

