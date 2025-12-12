import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-company',
  standalone: true,
  imports: [CommonModule, ButtonModule],
  template: `
    <div class="company-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Entreprise</h1>
          <p class="page-subtitle">Informations de votre entreprise</p>
        </div>
        <button pButton label="Modifier" icon="pi pi-pencil" class="p-button-outlined"></button>
      </div>

      <div class="info-card">
        <div class="info-header">
          <div class="company-avatar">
            <i class="pi pi-building"></i>
          </div>
          <div class="company-main-info">
            <h2>Mon Entreprise</h2>
            <p>Aucune information configurée</p>
          </div>
        </div>

        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">Adresse</span>
            <span class="info-value">-</span>
          </div>
          <div class="info-item">
            <span class="info-label">SIRET</span>
            <span class="info-value">-</span>
          </div>
          <div class="info-item">
            <span class="info-label">N° TVA</span>
            <span class="info-value">-</span>
          </div>
          <div class="info-item">
            <span class="info-label">Email</span>
            <span class="info-value">-</span>
          </div>
          <div class="info-item">
            <span class="info-label">Téléphone</span>
            <span class="info-value">-</span>
          </div>
          <div class="info-item">
            <span class="info-label">Site web</span>
            <span class="info-value">-</span>
          </div>
        </div>
      </div>
    </div>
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
export class CompanyComponent {}

