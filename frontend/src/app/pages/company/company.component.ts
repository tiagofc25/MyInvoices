import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { CompanyService } from '../../services/company.service';
import { Company } from '../../models/company.model';
import { EditCompanyDialogComponent } from './components/edit-company-dialog/edit-company-dialog.component';

@Component({
  selector: 'app-company',
  standalone: true,
  imports: [
    CommonModule, 
    ButtonModule, 
    ToastModule,
    EditCompanyDialogComponent
  ],
  providers: [MessageService],
  template: `
    <p-toast></p-toast>
    <div class="company-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Entreprise</h1>
          <p class="page-subtitle">Informations de votre entreprise</p>
        </div>
        <button 
          *ngIf="isAdmin" 
          pButton 
          label="Modifier" 
          icon="pi pi-pencil" 
          class="p-button-outlined"
          (click)="editDialogVisible = true">
        </button>
      </div>

      <div class="info-card" *ngIf="company">
        <div class="info-header">
          <div class="company-avatar" *ngIf="company.logo_url" [style.background-image]="'url(' + company.logo_url + ')'">
          </div>
          <div class="company-avatar" *ngIf="!company.logo_url">
            <i class="pi pi-building"></i>
          </div>
          <div class="company-main-info">
            <h2>{{ company.name }}</h2>
            <p>{{ company.legal_form || 'Forme juridique non renseignée' }}</p>
          </div>
        </div>

        <div class="info-section">
          <h3 class="section-title">Informations légales</h3>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">SIRET</span>
              <span class="info-value">{{ company.siret || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">N° TVA Intracommunautaire</span>
              <span class="info-value">{{ company.tva_intracom || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">RCS</span>
              <span class="info-value">{{ company.rcs || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Ville RCS</span>
              <span class="info-value">{{ company.rcs_city || '-' }}</span>
            </div>
          </div>
        </div>

        <div class="info-section">
          <h3 class="section-title">Coordonnées</h3>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Adresse</span>
              <span class="info-value">{{ getFullAddress() }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Email</span>
              <span class="info-value">{{ company.email || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Téléphone</span>
              <span class="info-value">{{ company.phone_number || '-' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Pays</span>
              <span class="info-value">{{ company.country || '-' }}</span>
            </div>
          </div>
        </div>

        <div class="info-section" *ngIf="company.activity_category">
          <h3 class="section-title">Activité</h3>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Catégorie d'activité</span>
              <span class="info-value">{{ company.activity_category }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="info-card" *ngIf="!company && !isLoading">
        <div class="empty-state">
          <i class="pi pi-building"></i>
          <h3>Aucune entreprise trouvée</h3>
          <p>Les informations de l'entreprise n'ont pas pu être chargées.</p>
        </div>
      </div>

      <div class="info-card" *ngIf="isLoading">
        <div class="loading-state">
          <i class="pi pi-spin pi-spinner"></i>
          <p>Chargement des informations...</p>
        </div>
      </div>
    </div>

    <!-- Dialog de modification de l'entreprise -->
    <app-edit-company-dialog
      [(visible)]="editDialogVisible"
      [company]="company"
      [isSaving]="isSaving"
      (save)="onSaveCompany($event)">
    </app-edit-company-dialog>
  `,
  styles: [`
    .company-page {
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 32px;
    }

    .page-title {
      font-size: 1.75rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 4px 0;
    }

    .page-subtitle {
      font-size: 0.9375rem;
      color: var(--gray-500);
      margin: 0;
    }

    .info-card {
      background: #ffffff;
      border-radius: 12px;
      border: 1px solid var(--gray-200);
      padding: 32px;
    }

    .info-header {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 32px;
      padding-bottom: 24px;
      border-bottom: 1px solid var(--gray-100);
    }

    .company-avatar {
      width: 72px;
      height: 72px;
      border-radius: 16px;
      background-color: var(--primary-100);
      background-size: cover;
      background-position: center;
      color: var(--primary-600);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.75rem;
    }

    .company-main-info h2 {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 4px 0;
    }

    .company-main-info p {
      color: var(--gray-500);
      margin: 0;
      font-size: 0.875rem;
    }

    .info-section {
      margin-bottom: 28px;
    }

    .info-section:last-child {
      margin-bottom: 0;
    }

    .section-title {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--gray-700);
      margin: 0 0 16px 0;
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 24px;
    }

    .info-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .info-label {
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--gray-500);
    }

    .info-value {
      font-size: 0.9375rem;
      color: var(--gray-800);
    }

    .empty-state,
    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px 24px;
      text-align: center;
    }

    .empty-state i,
    .loading-state i {
      font-size: 3rem;
      color: var(--gray-400);
      margin-bottom: 16px;
    }

    .empty-state h3 {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 8px 0;
    }

    .empty-state p,
    .loading-state p {
      color: var(--gray-500);
      margin: 0;
    }
  `]
})
export class CompanyComponent implements OnInit {
  company: Company | null = null;
  isLoading = false;
  isAdmin = false;
  editDialogVisible = false;
  isSaving = false;

  private companyService = inject(CompanyService);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const companyId = params['id'];
      if (companyId) {
        this.loadCompany(+companyId);
      }
    });
  }

  private loadCompany(id: number): void {
    this.isLoading = true;
    this.companyService.getCompanyById(id).subscribe({
      next: (company) => {
        this.company = company;
        this.isLoading = false;
        
        // Vérifier si l'utilisateur est admin de cette entreprise
        if (company) {
          this.checkAdminRole(company);
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement de l\'entreprise:', error);
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de charger les informations de l\'entreprise'
        });
      }
    });
  }

  private checkAdminRole(company: Company): void {
    // Si le rôle est déjà présent dans l'objet company (venant de getMyCompanies)
    if (company.role) {
      this.isAdmin = company.role === 'admin';
    } else {
      // Sinon, vérifier via les companies admin de l'utilisateur
      this.companyService.getAdminCompanies().subscribe({
        next: (adminCompanies) => {
          this.isAdmin = adminCompanies.some(c => c.id === company.id);
        },
        error: (error) => {
          console.error('Erreur lors de la vérification du rôle admin:', error);
          this.isAdmin = false;
        }
      });
    }
  }

  getFullAddress(): string {
    if (!this.company) return '-';
    
    const parts = [
      this.company.street_number,
      this.company.street,
      this.company.postal_code,
      this.company.city
    ].filter(part => part && part.trim() !== '');
    
    return parts.length > 0 ? parts.join(' ') : '-';
  }

  onSaveCompany(companyData: Partial<Company>): void {
    if (!this.company?.id) return;
    
    this.isSaving = true;
    this.companyService.updateCompanyById(this.company.id, companyData).subscribe({
      next: (updatedCompany) => {
        this.company = updatedCompany;
        this.isSaving = false;
        this.editDialogVisible = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: 'Les informations de l\'entreprise ont été mises à jour'
        });
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour de l\'entreprise:', error);
        this.isSaving = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de mettre à jour les informations de l\'entreprise'
        });
      }
    });
  }
}

