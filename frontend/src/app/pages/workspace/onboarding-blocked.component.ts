import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { CompanyService } from '../../services/company.service';
import { Company } from '../../models/company.model';

@Component({
  selector: 'app-onboarding-blocked',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    CardModule
  ],
  template: `
    <div class="onboarding-blocked-page">
      <div class="blocked-container">
        <!-- Icon -->
        <div class="blocked-icon">
          <i class="pi pi-lock"></i>
        </div>

        <!-- Content -->
        <div class="blocked-content">
          <h1>Configuration en cours</h1>
          <p class="company-name" *ngIf="company">{{ company.name }}</p>
          
          <div class="message-box">
            <i class="pi pi-info-circle"></i>
            <div class="message-text">
              <p>
                L'onboarding de cette entreprise n'a pas encore été complété.
                Veuillez contacter votre administrateur pour finaliser la configuration.
              </p>
            </div>
          </div>

          <div class="info-section">
            <h3>Que faire ?</h3>
            <ul>
              <li>
                <i class="pi pi-check"></i>
                <span>Contactez l'administrateur de votre entreprise</span>
              </li>
              <li>
                <i class="pi pi-check"></i>
                <span>Demandez-lui de compléter la configuration</span>
              </li>
              <li>
                <i class="pi pi-check"></i>
                <span>Vous pourrez accéder à l'espace de travail une fois la configuration terminée</span>
              </li>
            </ul>
          </div>

          <!-- Actions -->
          <div class="actions">
            <button 
              pButton 
              label="Retour aux espaces de travail" 
              icon="pi pi-arrow-left"
              class="p-button-primary"
              (click)="goBack()"
            ></button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .onboarding-blocked-page {
      min-height: 100vh;
      background: linear-gradient(135deg, var(--orange-50) 0%, var(--orange-100) 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .blocked-container {
      width: 100%;
      max-width: 600px;
      background: #ffffff;
      border-radius: 20px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
      padding: 48px;
      text-align: center;
    }

    .blocked-icon {
      width: 96px;
      height: 96px;
      background: linear-gradient(135deg, var(--orange-400) 0%, var(--orange-600) 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 32px;
      animation: pulse 2s ease-in-out infinite;
    }

    @keyframes pulse {
      0%, 100% {
        transform: scale(1);
        box-shadow: 0 0 0 0 rgba(251, 146, 60, 0.4);
      }
      50% {
        transform: scale(1.05);
        box-shadow: 0 0 0 20px rgba(251, 146, 60, 0);
      }
    }

    .blocked-icon i {
      font-size: 3rem;
      color: #ffffff;
    }

    .blocked-content h1 {
      font-size: 2rem;
      font-weight: 700;
      color: var(--gray-800);
      margin: 0 0 8px 0;
    }

    .company-name {
      font-size: 1.125rem;
      color: var(--primary-600);
      font-weight: 600;
      margin: 0 0 32px 0;
    }

    .message-box {
      background: var(--orange-50);
      border: 2px solid var(--orange-200);
      border-radius: 12px;
      padding: 20px;
      display: flex;
      gap: 16px;
      text-align: left;
      margin-bottom: 32px;
    }

    .message-box > i {
      font-size: 1.5rem;
      color: var(--orange-600);
      flex-shrink: 0;
      margin-top: 2px;
    }

    .message-text p {
      margin: 0;
      color: var(--gray-700);
      font-size: 0.9375rem;
      line-height: 1.6;
    }

    .info-section {
      background: var(--gray-50);
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 32px;
      text-align: left;
    }

    .info-section h3 {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 16px 0;
    }

    .info-section ul {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .info-section li {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      color: var(--gray-700);
      font-size: 0.9375rem;
      line-height: 1.5;
    }

    .info-section li i {
      color: var(--green-600);
      font-size: 1rem;
      margin-top: 2px;
      flex-shrink: 0;
    }

    .actions {
      display: flex;
      justify-content: center;
    }

    .actions button {
      min-width: 240px;
    }

    @media (max-width: 768px) {
      .blocked-container {
        padding: 32px 24px;
      }

      .blocked-content h1 {
        font-size: 1.5rem;
      }

      .actions button {
        width: 100%;
        min-width: auto;
      }
    }
  `]
})
export class OnboardingBlockedComponent implements OnInit {
  company: Company | null = null;

  private companyService = inject(CompanyService);
  private router = inject(Router);

  ngOnInit(): void {
    // Récupérer l'entreprise depuis le localStorage
    this.company = this.companyService.getCurrentCompanyFromStorage();

    // Si pas d'entreprise, rediriger vers la sélection
    if (!this.company) {
      this.router.navigate(['/workspace']);
    }
  }

  goBack(): void {
    this.router.navigate(['/workspace']);
  }
}

