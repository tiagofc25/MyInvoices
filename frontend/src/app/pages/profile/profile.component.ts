import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { ChangePasswordDialogComponent } from './change-password-dialog/change-password-dialog.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    ChangePasswordDialogComponent
  ],
  template: `
    <div class="profile-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Profil</h1>
          <p class="page-subtitle">Gérez vos informations personnelles</p>
        </div>
        <button pButton label="Modifier" icon="pi pi-pencil" class="p-button-outlined"></button>
      </div>

      <div class="profile-card">
        <div class="profile-header">
          <div class="profile-avatar">
            <i class="pi pi-user"></i>
          </div>
          <div class="profile-main-info">
            <h2>Utilisateur</h2>
            <span class="role-badge">Administrateur</span>
          </div>
        </div>

        <div class="info-section">
          <h3 class="section-title">Informations personnelles</h3>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">Email</span>
              <span class="info-value">user&#64;example.com</span>
            </div>
            <div class="info-item">
              <span class="info-label">Téléphone</span>
              <span class="info-value">-</span>
            </div>
          </div>
        </div>

        <div class="info-section">
          <h3 class="section-title">Sécurité</h3>
          <button pButton label="Changer le mot de passe" icon="pi pi-lock" class="p-button-text" (click)="showPasswordDialog = true"></button>
        </div>
      </div>
    </div>

    <!-- Dialog de changement de mot de passe -->
    <app-change-password-dialog
      [(visible)]="showPasswordDialog"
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
export class ProfileComponent {
  showPasswordDialog = false;

  onPasswordChanged(): void {
    // Vous pouvez ajouter ici une logique supplémentaire après le changement de mot de passe
    console.log('Mot de passe modifié avec succès');
  }
}

