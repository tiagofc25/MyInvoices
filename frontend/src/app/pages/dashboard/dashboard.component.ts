import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardStats, DashboardInvoiceSummary, DashboardCollaboratorSummary } from '../../models/dashboard.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard">
      <div class="dashboard-header">
        <div>
          <h1 class="page-title">Dashboard</h1>
          <p class="page-subtitle">Bienvenue sur votre tableau de bord</p>
        </div>
      </div>

      <div class="bento-grid" *ngIf="stats">
        <!-- Factures Payées -->
        <div class="bento-card paid-card" (click)="navigateToInvoices('paid')">
          <div class="card-header">
            <div class="card-icon paid-icon">
              <i class="pi pi-check-circle"></i>
            </div>
            <div class="card-title-section">
              <h3 class="card-title">Factures Payées</h3>
              <p class="card-count">{{ stats.paidInvoicesCount }} ce mois</p>
            </div>
          </div>
          <div class="card-list">
            <div class="invoice-item" *ngFor="let invoice of stats.paidInvoices">
              <div class="invoice-info">
                <span class="invoice-number">{{ invoice.invoiceNumber }}</span>
                <span class="invoice-client">{{ invoice.clientName }}</span>
              </div>
              <span class="invoice-amount">{{ formatAmount(invoice.amount) }}</span>
            </div>
          </div>
        </div>

        <!-- Factures En Attente -->
        <div class="bento-card pending-card" (click)="navigateToInvoices('pending')">
          <div class="card-header">
            <div class="card-icon pending-icon">
              <i class="pi pi-clock"></i>
            </div>
            <div class="card-title-section">
              <h3 class="card-title">Factures En Attente</h3>
              <p class="card-count">{{ stats.pendingInvoicesCount }} factures</p>
            </div>
          </div>
          <div class="card-list">
            <div class="invoice-item" *ngFor="let invoice of stats.pendingInvoices">
              <div class="invoice-info">
                <span class="invoice-number">{{ invoice.invoiceNumber }}</span>
                <span class="invoice-client">{{ invoice.clientName }}</span>
              </div>
              <span class="invoice-amount">{{ formatAmount(invoice.amount) }}</span>
            </div>
          </div>
        </div>

        <!-- Factures Brouillons -->
        <div class="bento-card draft-card" (click)="navigateToInvoices('draft')">
          <div class="card-header">
            <div class="card-icon draft-icon">
              <i class="pi pi-file-edit"></i>
            </div>
            <div class="card-title-section">
              <h3 class="card-title">Brouillons</h3>
              <p class="card-count">{{ stats.draftInvoicesCount }} factures</p>
            </div>
          </div>
          <div class="card-list">
            <div class="invoice-item" *ngFor="let invoice of stats.draftInvoices">
              <div class="invoice-info">
                <span class="invoice-number">{{ invoice.invoiceNumber }}</span>
                <span class="invoice-client">{{ invoice.clientName }}</span>
              </div>
              <span class="invoice-amount">{{ formatAmount(invoice.amount) }}</span>
            </div>
          </div>
        </div>

        <!-- Chiffre d'Affaires -->
        <div class="bento-card revenue-card large-card">
          <div class="card-header">
            <div class="card-icon revenue-icon">
              <i class="pi pi-chart-line"></i>
            </div>
            <div class="card-title-section">
              <h3 class="card-title">Chiffre d'Affaires</h3>
              <p class="card-count">Ce mois</p>
            </div>
          </div>
          <div class="revenue-content">
            <div class="revenue-stats">
              <div class="revenue-item">
                <div class="revenue-label">Chiffre d'affaires actuel</div>
                <div class="revenue-amount current">{{ formatAmount(stats.monthlyRevenue) }}</div>
                <p class="revenue-description">Factures payées</p>
              </div>
              <div class="revenue-item">
                <div class="revenue-label">Chiffre d'affaires potentiel</div>
                <div class="revenue-amount potential">{{ formatAmount(getPotentialRevenue()) }}</div>
                <p class="revenue-description">Factures en attente</p>
              </div>
            </div>
            <div class="revenue-evolution" *ngIf="getRevenueEvolution() !== null">
              <div class="evolution-indicator" [class.positive]="getRevenueEvolution()! > 0" [class.negative]="getRevenueEvolution()! < 0">
                <i class="pi" [class.pi-arrow-up]="getRevenueEvolution()! > 0" [class.pi-arrow-down]="getRevenueEvolution()! < 0"></i>
                <span>{{ getRevenueEvolution()! > 0 ? '+' : '' }}{{ getRevenueEvolution() | number:'1.1-1' }}%</span>
              </div>
              <p class="evolution-description">par rapport au mois précédent</p>
            </div>
          </div>
        </div>

        <!-- Collaborateurs -->
        <div class="bento-card collaborators-card" (click)="navigateToCollaborators()">
          <div class="card-header">
            <div class="card-icon collaborators-icon">
              <i class="pi pi-users"></i>
            </div>
            <div class="card-title-section">
              <h3 class="card-title">Collaborateurs</h3>
              <p class="card-count">{{ stats.collaboratorsCount }} membres</p>
            </div>
          </div>
          <div class="card-list">
            <div class="collaborator-item" *ngFor="let collab of stats.collaborators">
              <div class="collaborator-avatar">
                {{ getInitials(collab.firstName, collab.lastName) }}
              </div>
              <div class="collaborator-info">
                <span class="collaborator-name">{{ collab.firstName }} {{ collab.lastName }}</span>
                <span class="collaborator-role">{{ collab.role }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Clients -->
        <div class="bento-card clients-card" (click)="navigateToClients()">
          <div class="card-header">
            <div class="card-icon clients-icon">
              <i class="pi pi-building"></i>
            </div>
            <div class="card-title-section">
              <h3 class="card-title">Clients</h3>
              <p class="card-count">{{ stats.clientsCount }} clients</p>
            </div>
          </div>
          <div class="card-list">
            <div class="client-item" *ngFor="let client of stats.clients">
              <div class="client-info">
                <span class="client-name">{{ client.companyName }}</span>
                <span class="client-email">{{ client.email }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Produits -->
        <div class="bento-card products-card" (click)="navigateToProducts()">
          <div class="card-header">
            <div class="card-icon products-icon">
              <i class="pi pi-box"></i>
            </div>
            <div class="card-title-section">
              <h3 class="card-title">Produits</h3>
              <p class="card-count">{{ stats.productsCount }} articles</p>
            </div>
          </div>
          <div class="products-content">
            <p class="products-description">Gérez vos produits et services</p>
            <div class="products-action">
              <i class="pi pi-arrow-right"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div class="loading-state" *ngIf="!stats">
        <i class="pi pi-spin pi-spinner" style="font-size: 2rem;"></i>
        <p>Chargement des données...</p>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      animation: fadeIn 0.4s ease;
    }

    @keyframes fadeIn {
      from { 
        opacity: 0; 
        transform: translateY(20px); 
      }
      to { 
        opacity: 1; 
        transform: translateY(0); 
      }
    }

    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
    }

    .page-title {
      font-size: 1.875rem;
      font-weight: 700;
      color: var(--gray-800);
      margin: 0 0 4px 0;
    }

    .page-subtitle {
      font-size: 0.9375rem;
      color: var(--gray-500);
      margin: 0;
    }

    /* Bento Grid Layout */
    .bento-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 24px;
      animation: staggerIn 0.6s ease;
    }

    @keyframes staggerIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    .bento-card {
      background: #ffffff;
      border-radius: 16px;
      padding: 24px;
      border: 1px solid var(--gray-200);
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
    }

    .bento-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--card-gradient-start), var(--card-gradient-end));
      transform: scaleX(0);
      transition: transform 0.3s ease;
    }

    .bento-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
    }

    .bento-card:hover::before {
      transform: scaleX(1);
    }

    .large-card {
      grid-column: span 2;
    }

    @media (max-width: 1200px) {
      .large-card {
        grid-column: span 1;
      }
    }

    /* Card Header */
    .card-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 20px;
    }

    .card-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      flex-shrink: 0;
    }

    .card-title-section {
      flex: 1;
    }

    .card-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 4px 0;
    }

    .card-count {
      font-size: 0.875rem;
      color: var(--gray-500);
      margin: 0;
    }

    /* Paid Card */
    .paid-card {
      --card-gradient-start: #10b981;
      --card-gradient-end: #059669;
    }

    .paid-icon {
      background-color: #d1fae5;
      color: #059669;
    }

    /* Pending Card */
    .pending-card {
      --card-gradient-start: #f59e0b;
      --card-gradient-end: #d97706;
    }

    .pending-icon {
      background-color: #fef3c7;
      color: #d97706;
    }

    /* Draft Card */
    .draft-card {
      --card-gradient-start: #8b5cf6;
      --card-gradient-end: #7c3aed;
    }

    .draft-icon {
      background-color: #ede9fe;
      color: #7c3aed;
    }

    /* Revenue Card */
    .revenue-card {
      --card-gradient-start: #3b82f6;
      --card-gradient-end: #2563eb;
    }

    .revenue-icon {
      background-color: #dbeafe;
      color: #2563eb;
    }

    .revenue-content {
      padding: 24px 0;
    }

    .revenue-stats {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      margin-bottom: 24px;
    }

    .revenue-item {
      text-align: center;
    }

    .revenue-label {
      font-size: 0.875rem;
      color: var(--gray-600);
      margin-bottom: 8px;
      font-weight: 500;
    }

    .revenue-amount {
      font-size: 2.5rem;
      font-weight: 700;
      margin-bottom: 8px;
      line-height: 1.2;
    }

    .revenue-amount.current {
      color: var(--gray-800);
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .revenue-amount.potential {
      color: var(--gray-800);
      background: linear-gradient(135deg, #f59e0b, #d97706);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .revenue-description {
      font-size: 0.875rem;
      color: var(--gray-500);
      margin: 0;
    }

    .revenue-evolution {
      text-align: center;
      padding-top: 24px;
      border-top: 1px solid var(--gray-200);
    }

    .evolution-indicator {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      border-radius: 8px;
      font-size: 1.125rem;
      font-weight: 600;
      margin-bottom: 8px;
    }

    .evolution-indicator.positive {
      background-color: #d1fae5;
      color: #059669;
    }

    .evolution-indicator.negative {
      background-color: #fee2e2;
      color: #dc2626;
    }

    .evolution-indicator i {
      font-size: 1rem;
    }

    .evolution-description {
      font-size: 0.875rem;
      color: var(--gray-500);
      margin: 0;
    }

    /* Collaborators Card */
    .collaborators-card {
      --card-gradient-start: #ec4899;
      --card-gradient-end: #db2777;
    }

    .collaborators-icon {
      background-color: #fce7f3;
      color: #db2777;
    }

    /* Clients Card */
    .clients-card {
      --card-gradient-start: #6366f1;
      --card-gradient-end: #4f46e5;
    }

    .clients-icon {
      background-color: #e0e7ff;
      color: #4f46e5;
    }

    /* Products Card */
    .products-card {
      --card-gradient-start: #14b8a6;
      --card-gradient-end: #0d9488;
    }

    .products-icon {
      background-color: #ccfbf1;
      color: #0d9488;
    }

    .products-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 0;
    }

    .products-description {
      font-size: 0.9375rem;
      color: var(--gray-600);
      margin: 0;
    }

    .products-action {
      width: 36px;
      height: 36px;
      border-radius: 8px;
      background-color: #ccfbf1;
      color: #0d9488;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s ease;
    }

    .bento-card:hover .products-action {
      transform: translateX(4px);
    }

    /* Card Lists */
    .card-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .invoice-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px;
      background-color: var(--gray-50);
      border-radius: 8px;
      transition: background-color 0.2s ease;
    }

    .invoice-item:hover {
      background-color: var(--gray-100);
    }

    .invoice-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .invoice-number {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--gray-800);
    }

    .invoice-client {
      font-size: 0.8125rem;
      color: var(--gray-500);
    }

    .invoice-amount {
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--gray-800);
    }

    .collaborator-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      background-color: var(--gray-50);
      border-radius: 8px;
      transition: background-color 0.2s ease;
    }

    .collaborator-item:hover {
      background-color: var(--gray-100);
    }

    .collaborator-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, #ec4899, #db2777);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 0.875rem;
      flex-shrink: 0;
    }

    .collaborator-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      flex: 1;
    }

    .collaborator-name {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--gray-800);
    }

    .collaborator-role {
      font-size: 0.8125rem;
      color: var(--gray-500);
    }

    .client-item {
      display: flex;
      align-items: center;
      padding: 12px;
      background-color: var(--gray-50);
      border-radius: 8px;
      transition: background-color 0.2s ease;
    }

    .client-item:hover {
      background-color: var(--gray-100);
    }

    .client-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1;
    }

    .client-name {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--gray-800);
    }

    .client-email {
      font-size: 0.8125rem;
      color: var(--gray-500);
    }

    /* Loading State */
    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 80px 20px;
      gap: 16px;
    }

    .loading-state p {
      font-size: 0.9375rem;
      color: var(--gray-500);
      margin: 0;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .bento-grid {
        grid-template-columns: 1fr;
      }

      .page-title {
        font-size: 1.5rem;
      }

      .revenue-stats {
        grid-template-columns: 1fr;
        gap: 24px;
      }

      .revenue-amount {
        font-size: 2rem;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private router = inject(Router);

  stats: DashboardStats | null = null;

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.dashboardService.getDashboardStats().subscribe({
      next: (data) => {
        this.stats = data;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des données du dashboard:', error);
      }
    });
  }

  formatAmount(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(amount);
  }

  getPotentialRevenue(): number {
    if (!this.stats) return 0;
    return this.stats.pendingInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  }

  getRevenueEvolution(): number | null {
    if (!this.stats || !this.stats.previousMonthRevenue || this.stats.previousMonthRevenue === 0) {
      return null;
    }
    const evolution = ((this.stats.monthlyRevenue - this.stats.previousMonthRevenue) / this.stats.previousMonthRevenue) * 100;
    return evolution;
  }

  getInitials(firstName: string, lastName: string): string {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }

  navigateToInvoices(filter?: string): void {
    this.router.navigate(['/invoices'], { queryParams: { status: filter } });
  }

  navigateToCollaborators(): void {
    this.router.navigate(['/company']);
  }

  navigateToProducts(): void {
    this.router.navigate(['/products']);
  }

  navigateToClients(): void {
    this.router.navigate(['/clients']);
  }
}

