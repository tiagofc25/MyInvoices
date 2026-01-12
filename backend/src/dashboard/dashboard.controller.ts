import { Controller, Get, UseGuards, Query, ParseIntPipe } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorators';
import type { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';
import { InvoiceStatsDto } from './dto/invoice-stats.dto';
import { ClientStatsDto } from './dto/client-stats.dto';
import { CollaboratorStatsDto } from './dto/collaborator-stats.dto';
import { ProductStatsDto } from './dto/product-stats.dto';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /**
   * GET /dashboard/invoices?companyId=1
   * Récupère toutes les statistiques des factures (payées, en attente, brouillon)
   * et les revenus mensuels pour une entreprise spécifique
   */
  @UseGuards(AuthGuard)
  @Get('invoices')
  async getInvoiceStats(
    @Query('companyId', ParseIntPipe) companyId: number,
    @CurrentUser() user: JwtPayload,
  ): Promise<InvoiceStatsDto> {
    return this.dashboardService.getInvoiceStats(companyId);
  }

  /**
   * GET /dashboard/clients?companyId=1
   * Récupère les statistiques des clients pour une entreprise spécifique
   */
  @UseGuards(AuthGuard)
  @Get('clients')
  async getClientStats(
    @Query('companyId', ParseIntPipe) companyId: number,
    @CurrentUser() user: JwtPayload,
  ): Promise<ClientStatsDto> {
    return this.dashboardService.getClientStats(companyId);
  }

  /**
   * GET /dashboard/collaborators?companyId=1
   * Récupère les statistiques des collaborateurs pour une entreprise spécifique
   */
  @UseGuards(AuthGuard)
  @Get('collaborators')
  async getCollaboratorStats(
    @Query('companyId', ParseIntPipe) companyId: number,
    @CurrentUser() user: JwtPayload,
  ): Promise<CollaboratorStatsDto> {
    return this.dashboardService.getCollaboratorStats(companyId);
  }

  /**
   * GET /dashboard/products?companyId=1
   * Récupère les statistiques des produits/articles pour une entreprise spécifique
   */
  @UseGuards(AuthGuard)
  @Get('products')
  async getProductStats(
    @Query('companyId', ParseIntPipe) companyId: number,
    @CurrentUser() user: JwtPayload,
  ): Promise<ProductStatsDto> {
    return this.dashboardService.getProductStats(companyId);
  }
}

