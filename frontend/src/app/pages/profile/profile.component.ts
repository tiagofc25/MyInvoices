import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ProfileService } from '../../services/profile.service';
import { Profile } from '../../models/profile.model';
import { Subscription, filter } from 'rxjs';
import { ChangePasswordDialogComponent } from './change-password-dialog/change-password-dialog.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterModule, ButtonModule, ChangePasswordDialogComponent],
  template: `
    <div class="profile-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Profil</h1>
          <p class="page-subtitle">Gérez vos informations personnelles</p>
        </div>
        <button pButton label="Modifier" icon="pi pi-pencil" class="p-button-outlined" routerLink="/profile/edit"></button>
      </div>

      <div class="profile-card">
        <div class="profile-header">
          <div class="profile-avatar" [style.background-image]="getProfilePictureUrl()">
            <i *ngIf="!profile?.profile_picture" class="pi pi-user"></i>
          </div>
          <div class="profile-main-info">
            <h2>{{ getDisplayName() }}</h2>
            <span class="role-badge">{{ profile?.company_role || 'Non renseigné' }}</span>
          </div>
        </div>

        <div class="info-section">
          <h3 class="section-title">Informations personnelles</h3>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Prénom</span>
              <span class="info-value">{{ profile?.first_name || 'non renseigné' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Nom</span>
              <span class="info-value">{{ profile?.last_name || 'non renseigné' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Téléphone</span>
              <span class="info-value">{{ profile?.phone || 'non renseigné' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Email professionnel</span>
              <span class="info-value">{{ profile?.professional_email || 'non renseigné' }}</span>
            </div>
          </div>
        </div>

        <div class="info-section">
          <h3 class="section-title">Informations professionnelles</h3>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Rôle dans l'entreprise</span>
              <span class="info-value">{{ profile?.company_role || 'non renseigné' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">Date d'arrivée</span>
              <span class="info-value">{{ getHireDateMonths() }}</span>
            </div>
          </div>
        </div>

        <div class="info-section">
          <h3 class="section-title">Sécurité</h3>
          <button pButton label="Changer le mot de passe" icon="pi pi-lock" class="p-button-text" (click)="showChangePasswordDialog = true"></button>
        </div>
      </div>
    </div>

    <app-change-password-dialog 
      [(visible)]="showChangePasswordDialog"
      (passwordChanged)="onPasswordChanged()">
    </app-change-password-dialog>
  `,
  styles: [`
    .profile-page {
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

    .profile-card {
      background: #ffffff;
      border-radius: 12px;
      border: 1px solid var(--gray-200);
      padding: 32px;
    }

    .profile-header {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 32px;
      padding-bottom: 24px;
      border-bottom: 1px solid var(--gray-100);
    }

    .profile-avatar {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background-color: var(--primary-100);
      background-size: cover;
      background-position: center;
      color: var(--primary-600);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
    }

    .profile-main-info h2 {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 8px 0;
    }

    .role-badge {
      display: inline-block;
      padding: 4px 12px;
      background-color: var(--primary-50);
      color: var(--primary-700);
      font-size: 0.75rem;
      font-weight: 500;
      border-radius: 20px;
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
  `]
})
export class ProfileComponent implements OnInit, OnDestroy {
  profile: Profile | null = null;
  isLoading = false;
  showChangePasswordDialog = false;
  private profileService = inject(ProfileService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);
  private routerSubscription?: Subscription;

  ngOnInit(): void {
    this.loadProfile();
    
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        if (event.url === '/profile' || event.urlAfterRedirects === '/profile') {
          this.loadProfile();
        }
      });
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  loadProfile(): void {
    this.isLoading = true;
    this.profileService.getCurrentProfile().subscribe({
      next: (profile) => {
        this.ngZone.run(() => {
          this.profile = profile;
          this.isLoading = false;
          this.cdr.markForCheck();
        });
      },
      error: (error) => {
        console.error('Erreur lors du chargement du profil:', error);
        this.ngZone.run(() => {
          this.isLoading = false;
        });
      }
    });
  }

  getProfilePictureUrl(): string {
    return this.profile?.profile_picture ? `url(${this.profile.profile_picture})` : 'none';
  }

  getDisplayName(): string {
    if (this.profile?.first_name || this.profile?.last_name) {
      const parts = [this.profile.first_name, this.profile.last_name].filter(Boolean);
      return parts.join(' ') || 'Utilisateur';
    }
    return 'Utilisateur';
  }

  getHireDateMonths(): string {
    if (!this.profile?.hire_date) {
      return 'non renseigné';
    }

    const hireDate = new Date(this.profile.hire_date);
    const now = new Date();
    
    const yearsDiff = now.getFullYear() - hireDate.getFullYear();
    const monthsDiff = now.getMonth() - hireDate.getMonth();
    const totalMonths = yearsDiff * 12 + monthsDiff;

    if (totalMonths < 1) {
      return 'Moins d\'un mois';
    } else if (totalMonths === 1) {
      return '1 mois';
    } else {
      return `${totalMonths} mois`;
    }
  }

  onPasswordChanged(): void {
    this.showChangePasswordDialog = false;
    // Optionnel: afficher une notification de succès
    console.log('Mot de passe changé avec succès');
  }
}

