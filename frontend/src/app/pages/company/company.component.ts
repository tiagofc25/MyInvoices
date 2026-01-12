import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService, ConfirmationService } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { RippleModule } from 'primeng/ripple';
import { CompanyService } from '../../services/company.service';
import { CompanyUserService, CompanyUser } from '../../services/company-user.service';
import { AuthService } from '../../services/auth.service';
import { Company } from '../../models/company.model';
import { ErrorStateComponent } from '../../components/error-state/error-state.component';
import { Subject, takeUntil, of, forkJoin } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';

@Component({
  selector: 'app-company',
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule,
    ButtonModule, 
    RippleModule,
    ToastModule,
    InputTextModule,
    SelectModule,
    ConfirmDialogModule,
    TooltipModule,
    ErrorStateComponent
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './company.component.html',
  styleUrls: [
    './company.component.css',
    './company-collaborators.component.css',
    './company-form.component.css'
  ]
})
export class CompanyComponent implements OnInit, OnDestroy {
  company: Company | null = null;
  collaborators: CompanyUser[] = [];
  isLoading = false;
  isLoadingCollaborators = false;
  hasError = false;
  errorTitle = 'Une erreur est survenue';
  errorMessage = 'Impossible de charger les informations de l\'entreprise.';
  isAdmin = false;
  currentUserId: number | null = null;
  activeTab: 'info' | 'collaborators' = 'info';
  
  // Formulaire d'ajout de collaborateur
  addCollaboratorForm!: FormGroup;
  showAddCollaboratorForm = false;
  isSubmittingCollaborator = false;
  
  // Options de rôles
  roleOptions = [
    { label: 'Administrateur', value: 'admin' },
    { label: 'Membre', value: 'member' },
    { label: 'Lecteur', value: 'viewer' }
  ];

  private companyService = inject(CompanyService);
  private companyUserService = inject(CompanyUserService);
  private authService = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.currentUserId = currentUser.id;
    }

    // Initialiser le formulaire d'ajout de collaborateur
    this.addCollaboratorForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      role: ['member', Validators.required]
    });

    this.route.params
      .pipe(
        takeUntil(this.destroy$)
      )
      .subscribe(params => {
        const companyId = params['id'];
        if (companyId) {
          this.loadCompany(+companyId);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadCompany(id: number): void {
    const cachedCompany = this.getCachedCompany(id);
    const cachedRole = this.getCachedUserRole(id);
    
    if (cachedCompany && cachedRole !== null) {
      this.company = cachedCompany;
      this.isAdmin = cachedRole === 'admin';
      this.hasError = false;
      this.isLoading = false;
      this.cdr.detectChanges();
      
      if (this.isAdmin) {
        this.loadCollaborators(id);
      }
      return;
    }
    
    this.isLoading = true;
    this.hasError = false;
    this.company = null;
    this.errorTitle = 'Une erreur est survenue';
    this.errorMessage = 'Impossible de charger les informations de l\'entreprise.';
    
    // Faire les requêtes HTTP nécessaires
    const company$ = cachedCompany 
      ? of(cachedCompany) 
      : this.companyService.getCompanyById(id);
      
    const role$ = cachedRole !== null
      ? of({ role: cachedRole })
      : (this.currentUserId 
        ? this.companyUserService.getUserRoleInCompany(id, this.currentUserId)
        : of({ role: null }));

    forkJoin({
      company: company$,
      roleResponse: role$
    })
      .pipe(
        takeUntil(this.destroy$),
        catchError((error: HttpErrorResponse) => {
          console.error('Erreur lors du chargement de l\'entreprise:', error);
          
          // Gérer les différents codes de statut HTTP
          if (error.status === 400) {
            this.errorTitle = 'Requête invalide';
            this.errorMessage = 'Les informations fournies sont incorrectes. Veuillez vérifier l\'ID de l\'entreprise.';
          } else if (error.status === 404) {
            this.errorTitle = 'Entreprise introuvable';
            this.errorMessage = 'L\'entreprise demandée n\'existe pas ou n\'est plus disponible.';
          } else if (error.status === 403) {
            this.errorTitle = 'Accès refusé';
            this.errorMessage = 'Vous n\'avez pas les permissions nécessaires pour accéder à cette entreprise.';
          } else if (error.status >= 500) {
            this.errorTitle = 'Erreur serveur';
            this.errorMessage = 'Une erreur est survenue côté serveur. Veuillez réessayer plus tard.';
          } else {
            this.errorTitle = 'Erreur de chargement';
            this.errorMessage = 'Impossible de charger les informations de l\'entreprise. Veuillez réessayer.';
          }
          
          this.hasError = true;
          
          return of(null);
        }),
        finalize(() => {
          // Garantit que isLoading est mis à false dans tous les cas
          // (succès, erreur, ou annulation via takeUntil)
          this.isLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (result) => {
          if (result) {
            // Succès : réponse 200
            this.company = result.company;
            this.isAdmin = result.roleResponse.role === 'admin';
            this.hasError = false;

            // Si l'utilisateur est admin, charger les collaborateurs
            if (this.isAdmin) {
              this.loadCollaborators(id);
            }
          }
          this.cdr.detectChanges();
        }
      });
  }

  private getCachedCompany(id: number): Company | null {
    try {
      const currentCompanyStr = localStorage.getItem('currentCompany');
      if (currentCompanyStr) {
        const currentCompany = JSON.parse(currentCompanyStr);
        // Vérifier que l'ID correspond
        if (currentCompany && currentCompany.id === id) {
          return currentCompany as Company;
        }
      }
    } catch (error) {
      console.error('Erreur lors de la récupération de currentCompany du localStorage:', error);
    }
    return null;
  }

  private getCachedUserRole(companyId: number): string | null {
    try {
      const currentCompanyStr = localStorage.getItem('currentCompany');
      if (currentCompanyStr) {
        const currentCompany = JSON.parse(currentCompanyStr);
        // Vérifier que l'ID correspond et que le rôle existe
        if (currentCompany && currentCompany.id === companyId && currentCompany.role) {
          return currentCompany.role;
        }
      }
    } catch (error) {
      console.error('Erreur lors de la récupération du rôle du localStorage:', error);
    }
    return null;
  }

  private loadCollaborators(companyId: number): void {
    // Vérifier d'abord si les collaborateurs sont en cache
    const cachedCollaborators = this.getCachedCollaborators(companyId);
    if (cachedCollaborators !== null) {
      this.collaborators = cachedCollaborators;
      this.isLoadingCollaborators = false;
      return;
    }

    // Seulement si on doit faire une requête HTTP, afficher le loader
    this.isLoadingCollaborators = true;
    this.collaborators = [];
    
    this.companyUserService.getCompanyUsers(companyId)
      .pipe(
        takeUntil(this.destroy$),
        catchError((error) => {
          console.error('Erreur lors du chargement des collaborateurs:', error);
          return of([]);
        })
      )
      .subscribe({
        next: (collaborators) => {
          this.collaborators = collaborators;
          this.isLoadingCollaborators = false;
          // Mettre en cache les collaborateurs pour les prochains chargements
          this.cacheCollaborators(companyId, collaborators);
        }
      });
  }

  private getCachedCollaborators(companyId: number): CompanyUser[] | null {
    try {
      const cacheKey = `company_${companyId}_collaborators`;
      const cachedStr = localStorage.getItem(cacheKey);
      if (cachedStr) {
        const cached = JSON.parse(cachedStr);
        // Vérifier si le cache n'est pas trop ancien (par exemple, moins de 5 minutes)
        if (cached.timestamp && (Date.now() - cached.timestamp) < 5 * 60 * 1000) {
          return cached.data as CompanyUser[];
        }
      }
    } catch (error) {
      console.error('Erreur lors de la récupération des collaborateurs du cache:', error);
    }
    return null;
  }

  private cacheCollaborators(companyId: number, collaborators: CompanyUser[]): void {
    try {
      const cacheKey = `company_${companyId}_collaborators`;
      const cacheData = {
        data: collaborators,
        timestamp: Date.now()
      };
      localStorage.setItem(cacheKey, JSON.stringify(cacheData));
    } catch (error) {
      console.error('Erreur lors de la mise en cache des collaborateurs:', error);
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

  onEdit(): void {
    if (this.company?.id && this.isAdmin) {
      this.router.navigate(['/company', this.company.id, 'edit']);
    }
  }

  getCollaboratorName(collab: CompanyUser): string {
    if (collab.firstName && collab.lastName) {
      return `${collab.firstName} ${collab.lastName}`;
    }
    if (collab.firstName) {
      return collab.firstName;
    }
    if (collab.lastName) {
      return collab.lastName;
    }
    return collab.email.split('@')[0];
  }

  getRoleLabel(role: string): string {
    const labels: { [key: string]: string } = {
      'admin': 'Administrateur',
      'member': 'Membre',
      'viewer': 'Lecteur'
    };
    return labels[role] || role;
  }

  formatDate(dateString: string | Date | undefined | null): string {
    if (!dateString) return '-';
    const date = dateString instanceof Date ? dateString : new Date(dateString);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('fr-FR', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }

  formatCapital(capital: number | null | undefined): string {
    if (!capital && capital !== 0) return '-';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(capital);
  }

  getStatusLabel(status: string | undefined): string {
    if (!status) return '-';
    const labels: { [key: string]: string } = {
      'onboarding_pending': 'Configuration en cours',
      'active': 'Active',
      'suspended': 'Suspendue',
      'closed': 'Fermée'
    };
    return labels[status] || status;
  }

  getActivityCategoryLabel(category: string | null | undefined): string {
    if (!category) return '-';
    
    const labels: { [key: string]: string } = {
      'conseil-services': 'Conseil et prestations de services',
      'informatique': 'Informatique et développement',
      'commerce': 'Commerce et vente',
      'artisanat': 'Artisanat',
      'batiment': 'Bâtiment et travaux',
      'sante': 'Santé et bien-être',
      'formation': 'Formation et éducation',
      'communication': 'Communication et marketing',
      'transport': 'Transport et logistique',
      'restauration': 'Restauration et hôtellerie',
      'immobilier': 'Immobilier',
      'autre': 'Autre'
    };
    return labels[category] || category;
  }

  // Gestion des collaborateurs
  toggleAddCollaboratorForm(): void {
    this.showAddCollaboratorForm = !this.showAddCollaboratorForm;
    if (!this.showAddCollaboratorForm) {
      this.addCollaboratorForm.reset({ role: 'member' });
    }
  }

  onSubmitAddCollaborator(): void {
    if (this.addCollaboratorForm.invalid || !this.company?.id) {
      this.addCollaboratorForm.markAllAsTouched();
      return;
    }

    this.isSubmittingCollaborator = true;
    const formValue = this.addCollaboratorForm.value;

    this.companyUserService.createCompanyUser(this.company.id, {
      email: formValue.email,
      role: formValue.role
    })
      .pipe(
        takeUntil(this.destroy$),
        catchError((error) => {
          console.error('Erreur lors de la création du collaborateur:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: error.error?.message || 'Impossible de créer le collaborateur'
          });
          return of(null);
        })
      )
      .subscribe({
        next: (newCollaborator) => {
          this.isSubmittingCollaborator = false;
          if (newCollaborator) {
            this.messageService.add({
              severity: 'success',
              summary: 'Succès',
              detail: 'Collaborateur ajouté avec succès'
            });
            // Rafraîchir la liste des collaborateurs
            if (this.company?.id) {
              this.invalidateCollaboratorsCache(this.company.id);
              this.loadCollaborators(this.company.id);
            }
            // Réinitialiser le formulaire
            this.addCollaboratorForm.reset({ role: 'member' });
            this.showAddCollaboratorForm = false;
          }
        }
      });
  }

  canBlockUser(collaborator: CompanyUser): boolean {
    // Ne peut pas bloquer un admin
    return collaborator.role !== 'admin' && !collaborator.isBlocked;
  }

  canUnblockUser(collaborator: CompanyUser): boolean {
    return collaborator.isBlocked === true;
  }

  onBlockUser(collaborator: CompanyUser): void {
    if (!this.company?.id || collaborator.role === 'admin') {
      return;
    }

    const companyId = this.company.id;

    this.confirmationService.confirm({
      message: `Êtes-vous sûr de vouloir bloquer l'accès de ${this.getCollaboratorName(collaborator)} ?`,
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Oui, bloquer',
      rejectLabel: 'Annuler',
      accept: () => {
        this.companyUserService.blockUserAccess(companyId, collaborator.id)
          .pipe(
            takeUntil(this.destroy$),
            catchError((error) => {
              console.error('Erreur lors du blocage:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Erreur',
                detail: 'Impossible de bloquer cet utilisateur'
              });
              return of(null);
            })
          )
          .subscribe({
            next: (response) => {
              if (response && response.success) {
                this.messageService.add({
                  severity: 'success',
                  summary: 'Succès',
                  detail: 'Utilisateur bloqué avec succès'
                });
                // Rafraîchir la liste
                if (this.company?.id) {
                  this.invalidateCollaboratorsCache(this.company.id);
                  this.loadCollaborators(this.company.id);
                }
              }
            }
          });
      }
    });
  }

  onUnblockUser(collaborator: CompanyUser): void {
    if (!this.company?.id) {
      return;
    }

    const companyId = this.company.id;

    this.confirmationService.confirm({
      message: `Êtes-vous sûr de vouloir débloquer l'accès de ${this.getCollaboratorName(collaborator)} ?`,
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Oui, débloquer',
      rejectLabel: 'Annuler',
      accept: () => {
        this.companyUserService.unblockUserAccess(companyId, collaborator.id)
          .pipe(
            takeUntil(this.destroy$),
            catchError((error) => {
              console.error('Erreur lors du déblocage:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Erreur',
                detail: 'Impossible de débloquer cet utilisateur'
              });
              return of(null);
            })
          )
          .subscribe({
            next: (response) => {
              if (response && response.success) {
                this.messageService.add({
                  severity: 'success',
                  summary: 'Succès',
                  detail: 'Utilisateur débloqué avec succès'
                });
                // Rafraîchir la liste
                if (this.company?.id) {
                  this.invalidateCollaboratorsCache(this.company.id);
                  this.loadCollaborators(this.company.id);
                }
              }
            }
          });
      }
    });
  }

  private invalidateCollaboratorsCache(companyId: number): void {
    try {
      const cacheKey = `company_${companyId}_collaborators`;
      localStorage.removeItem(cacheKey);
    } catch (error) {
      console.error('Erreur lors de l\'invalidation du cache:', error);
    }
  }

  onResendActivationEmail(collaborator: CompanyUser): void {
    if (!this.company?.id) {
      return;
    }

    const companyId = this.company.id;

    this.confirmationService.confirm({
      message: `Voulez-vous renvoyer l'email d'activation à ${collaborator.email} ?`,
      header: 'Confirmation',
      icon: 'pi pi-question-circle',
      acceptLabel: 'Oui, renvoyer',
      rejectLabel: 'Annuler',
      accept: () => {
        this.companyUserService.resendActivationEmail(companyId, collaborator.id)
          .pipe(
            takeUntil(this.destroy$),
            catchError((error) => {
              console.error('Erreur lors du renvoi de l\'email:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Erreur',
                detail: error.error?.message || 'Impossible de renvoyer l\'email d\'activation'
              });
              return of(null);
            })
          )
          .subscribe({
            next: (response) => {
              if (response) {
                this.messageService.add({
                  severity: 'success',
                  summary: 'Succès',
                  detail: response.message || 'Email d\'activation renvoyé avec succès'
                });
              }
            }
          });
      }
    });
  }

  canResendActivationEmail(collaborator: CompanyUser): boolean {
    return collaborator.accountStatus === 'pending' && !collaborator.isBlocked;
  }

  getAccountStatusLabel(status?: string): string {
    switch (status) {
      case 'active':
        return 'Actif';
      case 'pending':
        return 'En attente';
      case 'suspended':
        return 'Suspendu';
      default:
        return 'Inconnu';
    }
  }

  getAccountStatusClass(status?: string): string {
    switch (status) {
      case 'active':
        return 'status-active';
      case 'pending':
        return 'status-pending';
      case 'suspended':
        return 'status-suspended';
      default:
        return 'status-unknown';
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.addCollaboratorForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
