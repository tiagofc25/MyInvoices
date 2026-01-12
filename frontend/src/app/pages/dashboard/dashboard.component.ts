import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';
import { CompanyService } from '../../services/company.service';
import { DashboardStats } from '../../models/dashboard.model';

import { SkeletonCardComponent } from '../../components/dashboard/skeleton-card/skeleton-card.component';
import { InvoiceCardComponent } from '../../components/dashboard/invoice-card/invoice-card.component';
import { RevenueCardComponent } from '../../components/dashboard/revenue-card/revenue-card.component';
import { CollaboratorsCardComponent } from '../../components/dashboard/collaborators-card/collaborators-card.component';
import { ClientsCardComponent } from '../../components/dashboard/clients-card/clients-card.component';
import { ProductsCardComponent } from '../../components/dashboard/products-card/products-card.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    SkeletonCardComponent,
    InvoiceCardComponent,
    RevenueCardComponent,
    CollaboratorsCardComponent,
    ClientsCardComponent,
    ProductsCardComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  private companyService = inject(CompanyService);
  private router = inject(Router);

  // Signals pour l'état réactif
  stats = signal<DashboardStats | null>(null);
  loading = signal<boolean>(true);

  // Computed signals pour les valeurs dérivées
  potentialRevenue = computed(() => {
    const currentStats = this.stats();
    if (!currentStats) return 0;
    return currentStats.pendingInvoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  });

  revenueEvolution = computed(() => {
    const currentStats = this.stats();
    if (!currentStats || !currentStats.previousMonthRevenue || currentStats.previousMonthRevenue === 0) {
      return null;
    }
    return ((currentStats.monthlyRevenue - currentStats.previousMonthRevenue) / currentStats.previousMonthRevenue) * 100;
  });

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading.set(true);
    this.stats.set(null); // Reset stats pour éviter l'affichage de données obsolètes
    
    const company = this.companyService.getCurrentCompanyFromStorage();
    
    if (!company || !company.id) {
      console.error('Aucune entreprise trouvée dans le localStorage');
      this.loading.set(false);
      return;
    }
    
    this.dashboardService.getDashboardStats(company.id).subscribe({
      next: (data) => {
        console.log('Dashboard data loaded:', data);
        this.stats.set(data);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des données du dashboard:', error);
        this.loading.set(false);
        this.stats.set(null);
      }
    });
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
