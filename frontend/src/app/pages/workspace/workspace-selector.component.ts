import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { CompanyService } from '../../services/company.service';
import { AuthService } from '../../services/auth.service';
import { Company } from '../../models/company.model';

@Component({
  selector: 'app-workspace-selector',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    CardModule,
    ToastModule
  ],
  providers: [MessageService],
  template: `
    <p-toast position="top-right" [life]="4000"></p-toast>
    
    <div class="workspace-selector-page">
      <div class="workspace-container">
        <!-- Header -->
        <div class="workspace-header">
          <div class="brand-logo">
            <i class="pi pi-file-edit"></i>
          </div>
          <h1>MyInvoice</h1>
          <p class="user-info">Vous êtes connecté en tant que <strong>{{ userEmail }}</strong></p>
        </div>

        <!-- Content -->
        <div class="workspace-content">
          <h2>Sélectionnez un espace de travail</h2>
          <p class="subtitle">Choisissez l'entreprise avec laquelle vous souhaitez travailler</p>

          <!-- Loading State -->
          <div *ngIf="isLoading" class="loading-state">
            <i class="pi pi-spin pi-spinner"></i>
            <p>Chargement de vos espaces de travail...</p>
          </div>

          <!-- Companies Grid -->
          <div *ngIf="!isLoading && companies.length > 0" class="companies-grid">
            <div 
              *ngFor="let company of companies" 
              class="company-card"
              (click)="selectCompany(company)"
              [class.pending]="company.status === 'onboarding_pending'"
            >
              <div class="company-card-header">
                <div class="company-logo">
                  <i class="pi pi-building"></i>
                </div>
                <div class="company-badge" [class]="'badge-' + company.role">
                  {{ getRoleLabel(company.role) }}
                </div>
              </div>
              <div class="company-card-body">
                <h3>{{ company.name }}</h3>
                <p class="company-siret">SIRET: {{ company.siret }}</p>
                <div class="company-status" [class]="'status-' + company.status">
                  <i class="pi" [class]="getStatusIcon(company.status)"></i>
                  <span>{{ getStatusLabel(company.status) }}</span>
                </div>
              </div>
              <div class="company-card-footer">
                <span class="select-text">Cliquez pour sélectionner</span>
                <i class="pi pi-arrow-right"></i>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <div *ngIf="!isLoading && companies.length === 0" class="empty-state">
            <i class="pi pi-inbox"></i>
            <h3>Aucun espace de travail</h3>
            <p>Vous n'êtes associé à aucune entreprise pour le moment.</p>
          </div>
        </div>

        <!-- Footer -->
        <div class="workspace-footer">
          <button 
            pButton 
            label="Se déconnecter" 
            icon="pi pi-sign-out" 
            class="p-button-text p-button-secondary"
            (click)="logout()"
          ></button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .workspace-selector-page {
      min-height: 100vh;
      background: linear-gradient(135deg, var(--primary-50) 0%, var(--primary-100) 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .workspace-container {
      width: 100%;
      max-width: 900px;
      background: #ffffff;
      border-radius: 20px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
      padding: 48px;
    }

    .workspace-header {
      text-align: center;
      margin-bottom: 48px;
    }

    .brand-logo {
      width: 64px;
      height: 64px;
      background: linear-gradient(135deg, var(--primary-500) 0%, var(--primary-700) 100%);
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 16px;
    }

    .brand-logo i {
      font-size: 2rem;
      color: #ffffff;
    }

    .workspace-header h1 {
      font-size: 1.75rem;
      font-weight: 700;
      color: var(--gray-800);
      margin: 0 0 8px 0;
    }

    .user-info {
      color: var(--gray-600);
      font-size: 0.9375rem;
      margin: 0;
    }

    .user-info strong {
      color: var(--primary-600);
    }

    .workspace-content {
      margin-bottom: 32px;
    }

    .workspace-content h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 8px 0;
      text-align: center;
    }

    .subtitle {
      text-align: center;
      color: var(--gray-500);
      font-size: 0.9375rem;
      margin: 0 0 32px 0;
    }

    .loading-state {
      text-align: center;
      padding: 48px 0;
      color: var(--gray-500);
    }

    .loading-state i {
      font-size: 2.5rem;
      margin-bottom: 16px;
      color: var(--primary-500);
    }

    .companies-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 20px;
    }

    .company-card {
      background: var(--gray-50);
      border: 2px solid var(--gray-200);
      border-radius: 12px;
      padding: 20px;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .company-card:hover {
      border-color: var(--primary-500);
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    }

    .company-card.pending {
      border-color: var(--orange-300);
      background: var(--orange-50);
    }

    .company-card.pending:hover {
      border-color: var(--orange-500);
    }

    .company-card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .company-logo {
      width: 48px;
      height: 48px;
      background: linear-gradient(135deg, var(--primary-500) 0%, var(--primary-700) 100%);
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .company-logo i {
      font-size: 1.5rem;
      color: #ffffff;
    }

    .company-badge {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .badge-admin {
      background: var(--purple-100);
      color: var(--purple-700);
    }

    .badge-member {
      background: var(--blue-100);
      color: var(--blue-700);
    }

    .badge-viewer {
      background: var(--gray-200);
      color: var(--gray-700);
    }

    .company-card-body {
      flex: 1;
    }

    .company-card-body h3 {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 8px 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .company-siret {
      font-size: 0.8125rem;
      color: var(--gray-500);
      margin: 0 0 12px 0;
    }

    .company-status {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.8125rem;
      font-weight: 500;
    }

    .status-active {
      color: var(--green-600);
    }

    .status-onboarding_pending {
      color: var(--orange-600);
    }

    .status-suspended,
    .status-inactive {
      color: var(--red-600);
    }

    .company-card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 12px;
      border-top: 1px solid var(--gray-200);
      color: var(--primary-600);
      font-size: 0.875rem;
      font-weight: 500;
    }

    .company-card:hover .company-card-footer {
      color: var(--primary-700);
    }

    .empty-state {
      text-align: center;
      padding: 64px 0;
      color: var(--gray-500);
    }

    .empty-state i {
      font-size: 4rem;
      margin-bottom: 16px;
      color: var(--gray-300);
    }

    .empty-state h3 {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--gray-700);
      margin: 0 0 8px 0;
    }

    .empty-state p {
      margin: 0;
    }

    .workspace-footer {
      text-align: center;
      padding-top: 24px;
      border-top: 1px solid var(--gray-200);
    }

    @media (max-width: 768px) {
      .workspace-container {
        padding: 32px 24px;
      }

      .companies-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class WorkspaceSelectorComponent implements OnInit {
  companies: Company[] = [];
  isLoading = true;
  userEmail = '';

  private companyService = inject(CompanyService);
  private authService = inject(AuthService);
  private messageService = inject(MessageService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  ngOnInit(): void {
    // Récupérer l'email de l'utilisateur depuis le service d'auth
    const currentUser = this.authService.getCurrentUser();
    console.log('Current user in ngOnInit:', currentUser);
    
    if (currentUser) {
      this.userEmail = currentUser.email || '';
    } else {
      // Fallback sur localStorage
      const userData = localStorage.getItem('currentUser');
      if (userData) {
        try {
          const user = JSON.parse(userData);
          this.userEmail = user.email || '';
          console.log('User from localStorage:', user);
        } catch (error) {
          console.error('Erreur lors du parsing des données utilisateur:', error);
        }
      }
    }

    // Charger les entreprises
    this.loadCompanies();
  }

  loadCompanies(): void {
    console.log('loadCompanies called, isLoading:', this.isLoading);
    this.isLoading = true;
    this.cdr.detectChanges();
    
    this.companyService.getMyCompanies().subscribe({
      next: (companies) => {
        console.log('Companies received:', companies);
        this.companies = companies;
        this.isLoading = false;
        console.log('this.companies', this.companies);
        console.log('isLoading after set:', this.isLoading);
        this.cdr.detectChanges(); // Force la détection de changements
      },
      error: (error) => {
        console.error('Erreur lors du chargement des entreprises:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de charger vos espaces de travail',
          life: 4000
        });
        this.isLoading = false;
        this.cdr.detectChanges(); // Force la détection de changements
      }
    });
  }

  selectCompany(company: Company): void {
    const currentUser = this.authService.getCurrentUser();
    
    if (!currentUser || !currentUser.id) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Utilisateur non connecté',
        life: 4000
      });
      return;
    }

    // Mettre à jour le rôle de l'utilxisateur dans le localStorage
    this.authService.updateUserRoleInCurrentCompany(company.id as number, currentUser.id as number).subscribe({
      next: () => {
        // Vérifier le statut de l'entreprise
        if (company.status === 'onboarding_pending') {
          // Si l'utilisateur est admin, rediriger vers l'onboarding
          if (company.role === 'admin') {
            this.companyService.setCurrentCompany(company);
            this.messageService.add({
              severity: 'info',
              summary: 'Onboarding requis',
              detail: 'Veuillez compléter les informations de votre entreprise',
              life: 3000
            });
            this.router.navigate(['/onboarding']);
          } else {
            // Si l'utilisateur n'est pas admin, afficher la page de blocage
            this.companyService.setCurrentCompany(company);
            this.router.navigate(['/onboarding/blocked']);
          }
        } else if (company.status === 'active') {
          // Entreprise active, rediriger vers le dashboard
          this.companyService.setCurrentCompany(company);
          this.messageService.add({
            severity: 'success',
            summary: 'Espace de travail sélectionné',
            detail: `Bienvenue dans ${company.name}`,
            life: 3000
          });
          this.router.navigate(['/dashboard']);
        } else {
          // Statut suspendu ou inactif
          this.messageService.add({
            severity: 'warn',
            summary: 'Entreprise non disponible',
            detail: 'Cette entreprise n\'est pas accessible actuellement',
            life: 4000
          });
        }
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour du rôle:', error);
        // Continuer quand même avec le flux normal
        this.companyService.setCurrentCompany(company);
        if (company.status === 'active') {
          this.router.navigate(['/dashboard']);
        } else if (company.status === 'onboarding_pending') {
          this.router.navigate(['/onboarding']);
        }
      }
    });
  }

  getRoleLabel(role?: string): string {
    if (!role) return '';
    const labels: Record<string, string> = {
      'admin': 'Admin',
      'member': 'Membre',
      'viewer': 'Lecteur'
    };
    return labels[role] || role;
  }

  getStatusLabel(status?: string): string {
    const labels: Record<string, string> = {
      'active': 'Active',
      'onboarding_pending': 'Configuration requise',
      'suspended': 'Suspendue',
      'inactive': 'Inactive'
    };
    return labels[status || ''] || status || '';
  }

  getStatusIcon(status?: string): string {
    const icons: Record<string, string> = {
      'active': 'pi-check-circle',
      'onboarding_pending': 'pi-exclamation-circle',
      'suspended': 'pi-ban',
      'inactive': 'pi-times-circle'
    };
    return icons[status || ''] || 'pi-circle';
  }

  logout(): void {
    this.authService.signOut().subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Déconnexion réussie',
          detail: 'À bientôt !',
          life: 2000
        });
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 500);
      },
      error: (error) => {
        console.error('Erreur lors de la déconnexion:', error);
        // Même en cas d'erreur, on déconnecte l'utilisateur côté client
        localStorage.clear();
        this.router.navigate(['/login']);
      }
    });
  }
}

