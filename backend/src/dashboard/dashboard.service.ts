import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Invoice } from 'src/invoice/entities/invoice.entity';
import { Client } from 'src/client/entities/client.entity';
import { CompanyUser } from 'src/company-user/entities/company-user.entity';
import { Article } from 'src/article/entities/article.entity';
import { InvoiceStatsDto, InvoiceSummaryDto } from './dto/invoice-stats.dto';
import { ClientStatsDto, ClientSummaryDto } from './dto/client-stats.dto';
import { CollaboratorStatsDto, CollaboratorSummaryDto } from './dto/collaborator-stats.dto';
import { ProductStatsDto } from './dto/product-stats.dto';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
    @InjectRepository(Client)
    private clientRepository: Repository<Client>,
    @InjectRepository(CompanyUser)
    private companyUserRepository: Repository<CompanyUser>,
    @InjectRepository(Article)
    private articleRepository: Repository<Article>,
  ) {}

  /**
   * Récupère les statistiques des factures pour une entreprise
   * @param companyId - ID de l'entreprise
   * @returns InvoiceStatsDto
   */
  async getInvoiceStats(companyId: number): Promise<InvoiceStatsDto> {
    // Récupérer toutes les factures de l'entreprise avec les informations du client
    const allInvoices = await this.invoiceRepository.find({
      where: { company_id: companyId },
      relations: ['client'],
      order: { invoice_date: 'DESC' },
    });

    // Filtrer les factures payées
    const paidInvoices = allInvoices.filter(
      (inv) => inv.status === 'paid',
    );

    // Filtrer les factures en attente (envoyées mais non payées)
    const pendingInvoices = allInvoices.filter(
      (inv) => inv.status === 'sent' || inv.status === 'overdue',
    );

    // Filtrer les factures en brouillon
    const draftInvoices = allInvoices.filter(
      (inv) => inv.status === 'draft',
    );

    // Calculer le revenu du mois en cours
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const monthlyInvoices = await this.invoiceRepository.find({
      where: {
        company_id: companyId,
        status: 'paid',
        paid_at: Between(firstDayOfMonth, lastDayOfMonth),
      },
    });

    const monthlyRevenue = monthlyInvoices.reduce(
      (sum, inv) => sum + Number(inv.total_ttc || 0),
      0,
    );

    // Calculer le revenu du mois précédent
    const firstDayOfPreviousMonth = new Date(
      now.getFullYear(),
      now.getMonth() - 1,
      1,
    );
    const lastDayOfPreviousMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const previousMonthInvoices = await this.invoiceRepository.find({
      where: {
        company_id: companyId,
        status: 'paid',
        paid_at: Between(firstDayOfPreviousMonth, lastDayOfPreviousMonth),
      },
    });

    const previousMonthRevenue = previousMonthInvoices.reduce(
      (sum, inv) => sum + Number(inv.total_ttc || 0),
      0,
    );

    // Mapper les factures au format DTO
    const mapToSummary = (invoice: Invoice): InvoiceSummaryDto => ({
      id: invoice.id,
      invoiceNumber: invoice.invoice_number || 'N/A',
      clientName: invoice.client?.name || 'Client inconnu',
      amount: Number(invoice.total_ttc || 0),
      issueDate: invoice.invoice_date,
      status: this.getStatusLabel(invoice.status),
    });

    return {
      paidInvoicesCount: paidInvoices.length,
      paidInvoices: paidInvoices.slice(0, 5).map(mapToSummary),

      pendingInvoicesCount: pendingInvoices.length,
      pendingInvoices: pendingInvoices.slice(0, 5).map(mapToSummary),

      draftInvoicesCount: draftInvoices.length,
      draftInvoices: draftInvoices.slice(0, 5).map(mapToSummary),

      monthlyRevenue: Math.round(monthlyRevenue * 100) / 100,
      previousMonthRevenue: Math.round(previousMonthRevenue * 100) / 100,
    };
  }

  /**
   * Récupère les statistiques des clients pour une entreprise
   * @param companyId - ID de l'entreprise
   * @returns ClientStatsDto
   */
  async getClientStats(companyId: number): Promise<ClientStatsDto> {
    const clients = await this.clientRepository.find({
      where: { company_id: companyId },
      order: { created_at: 'DESC' },
    });

    const clientSummaries: ClientSummaryDto[] = clients.slice(0, 5).map((client) => ({
      id: client.id,
      companyName: client.name,
      email: client.email || 'N/A',
      createdAt: client.created_at,
    }));

    return {
      clientsCount: clients.length,
      clients: clientSummaries,
    };
  }

  /**
   * Récupère les statistiques des collaborateurs pour une entreprise
   * @param companyId - ID de l'entreprise
   * @returns CollaboratorStatsDto
   */
  async getCollaboratorStats(companyId: number): Promise<CollaboratorStatsDto> {
    const companyUsers = await this.companyUserRepository.find({
      where: { company_id: companyId },
      relations: ['user', 'user.profile'],
      order: { created_at: 'DESC' },
    });

    const collaboratorSummaries: CollaboratorSummaryDto[] = companyUsers
      .slice(0, 5)
      .map((cu) => ({
        id: cu.user_id,
        firstName: cu.user?.profile?.first_name || 'N/A',
        lastName: cu.user?.profile?.last_name || 'N/A',
        email: cu.user?.email || 'N/A',
        role: this.getRoleLabel(cu.role),
        addedAt: cu.created_at,
      }));

    return {
      collaboratorsCount: companyUsers.length,
      collaborators: collaboratorSummaries,
    };
  }

  /**
   * Récupère les statistiques des produits pour une entreprise
   * @param companyId - ID de l'entreprise
   * @returns ProductStatsDto
   */
  async getProductStats(companyId: number): Promise<ProductStatsDto> {
    const productsCount = await this.articleRepository.count({
      where: { company_id: companyId, is_active: true },
    });

    return {
      productsCount,
    };
  }

  /**
   * Helper pour obtenir le label du statut de facture
   */
  private getStatusLabel(status: string): string {
    const statusMap: Record<string, string> = {
      draft: 'Draft',
      sent: 'Finalized',
      paid: 'Paid',
      overdue: 'Overdue',
      cancelled: 'Cancelled',
    };
    return statusMap[status] || status;
  }

  /**
   * Helper pour obtenir le label du rôle de collaborateur
   */
  private getRoleLabel(role: string): string {
    const roleMap: Record<string, string> = {
      admin: 'Administrateur',
      member: 'Membre',
      viewer: 'Lecteur',
    };
    return roleMap[role] || role;
  }
}

