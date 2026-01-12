export interface DashboardMetrics {
  totalRevenue: number;
  outstandingInvoices: number;
  numberOfClients: number;
}

export interface DashboardInvoiceSummary {
  id: string;
  invoiceNumber: string;
  clientName: string;
  amount: number;
  issueDate: Date;
  status: string;
}

export interface DashboardCollaboratorSummary {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  addedAt: Date;
}

export interface DashboardClientSummary {
  id: string;
  companyName: string;
  email: string;
  createdAt: Date;
}

export interface DashboardStats {
  paidInvoicesCount: number;
  paidInvoices: DashboardInvoiceSummary[];
  
  pendingInvoicesCount: number;
  pendingInvoices: DashboardInvoiceSummary[];
  
  draftInvoicesCount: number;
  draftInvoices: DashboardInvoiceSummary[];
  
  collaboratorsCount: number;
  collaborators: DashboardCollaboratorSummary[];
  
  clientsCount: number;
  clients: DashboardClientSummary[];
  
  monthlyRevenue: number;
  previousMonthRevenue?: number;
  
  productsCount: number;
}