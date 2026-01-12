import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { FileUploadModule } from 'primeng/fileupload';
import { StepsModule } from 'primeng/steps';
import { ToastModule } from 'primeng/toast';
import { MenuItem, MessageService } from 'primeng/api';
import { CompanyService } from '../../services/company.service';
import { Company } from '../../models/company.model';

@Component({
  selector: 'app-onboarding',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule,
    RippleModule,
    SelectModule,
    InputNumberModule,
    FileUploadModule,
    StepsModule,
    ToastModule
  ],
  providers: [MessageService],
  template: `
    <p-toast position="top-right" [life]="4000"></p-toast>
    
    <div class="auth-page">
      <div class="onboarding-container">
        <!-- Header -->
        <div class="onboarding-header">
          <div class="brand-logo">
            <i class="pi pi-file-edit"></i>
          </div>
          <h1>Configuration de votre entreprise</h1>
          <p>Complétez les informations pour commencer à utiliser MyInvoice</p>
        </div>

        <!-- Steps Breadcrumb -->
        <div class="steps-wrapper">
          <p-steps 
            [model]="steps" 
            [activeIndex]="currentStep"
            [readonly]="false"
            (activeIndexChange)="onStepChange($event)"
          ></p-steps>
        </div>

        <!-- Form Container -->
        <div class="form-content">
          <form [formGroup]="onboardingForm">
            <!-- Step 1: Informations légales -->
            <div *ngIf="currentStep === 0" class="step-content" @fadeIn>
              <div class="step-header">
                <i class="pi pi-building step-icon"></i>
                <h2>Informations légales</h2>
                <p>Renseignez les informations juridiques de votre entreprise</p>
              </div>

              <div class="form-grid">
                <div class="form-field full-width">
                  <label for="legal_form">Forme juridique *</label>
                  <p-select
                    id="legal_form"
                    formControlName="legal_form"
                    [options]="legalForms"
                    placeholder="Sélectionnez une forme juridique"
                    [style]="{'width': '100%'}"
                    [class.input-error]="isFieldInvalid('legal_form')"
                  ></p-select>
                  <small *ngIf="isFieldInvalid('legal_form')" class="error-message">
                    <i class="pi pi-exclamation-circle"></i>
                    Forme juridique requise
                  </small>
                </div>

                <div class="form-field">
                  <label for="siret">SIRET *</label>
                  <div class="input-wrapper">
                    <i class="pi pi-id-card input-icon"></i>
                    <input
                      pInputText
                      id="siret"
                      formControlName="siret"
                      placeholder="123 456 789 00010"
                      maxlength="14"
                      [class.input-error]="isFieldInvalid('siret')"
                    />
                  </div>
                  <small *ngIf="isFieldInvalid('siret')" class="error-message">
                    <i class="pi pi-exclamation-circle"></i>
                    SIRET requis (14 chiffres)
                  </small>
                </div>

                <div class="form-field">
                  <label for="capital">Capital social (€)</label>
                  <p-inputNumber
                    id="capital"
                    formControlName="capital"
                    mode="decimal"
                    [minFractionDigits]="2"
                    [maxFractionDigits]="2"
                    placeholder="0.00"
                    [style]="{'width': '100%'}"
                  ></p-inputNumber>
                </div>

                <div class="form-field">
                  <label for="tva_intracom">TVA Intracommunautaire</label>
                  <div class="input-wrapper">
                    <i class="pi pi-globe input-icon"></i>
                    <input
                      pInputText
                      id="tva_intracom"
                      formControlName="tva_intracom"
                      placeholder="FR12345678901"
                    />
                  </div>
                </div>

                <div class="form-field">
                  <label for="rcs">RCS</label>
                  <div class="input-wrapper">
                    <i class="pi pi-bookmark input-icon"></i>
                    <input
                      pInputText
                      id="rcs"
                      formControlName="rcs"
                      placeholder="RCS Paris"
                    />
                  </div>
                </div>

                <div class="form-field">
                  <label for="rcs_city">Ville RCS</label>
                  <div class="input-wrapper">
                    <i class="pi pi-map-marker input-icon"></i>
                    <input
                      pInputText
                      id="rcs_city"
                      formControlName="rcs_city"
                      placeholder="Paris"
                    />
                  </div>
                </div>

                <div class="form-field">
                  <label for="rm">RM (Répertoire des Métiers)</label>
                  <div class="input-wrapper">
                    <i class="pi pi-book input-icon"></i>
                    <input
                      pInputText
                      id="rm"
                      formControlName="rm"
                      placeholder="RM 123456789"
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- Step 2: Adresse -->
            <div *ngIf="currentStep === 1" class="step-content" @fadeIn>
              <div class="step-header">
                <i class="pi pi-map step-icon"></i>
                <h2>Adresse de l'entreprise</h2>
                <p>Où est située votre entreprise ?</p>
              </div>

              <div class="form-grid">
                <div class="form-field" style="grid-column: span 1;">
                  <label for="street_number">Numéro</label>
                  <div class="input-wrapper">
                    <i class="pi pi-hashtag input-icon"></i>
                    <input
                      pInputText
                      id="street_number"
                      formControlName="street_number"
                      placeholder="123"
                    />
                  </div>
                </div>

                <div class="form-field" style="grid-column: span 3;">
                  <label for="street">Rue *</label>
                  <div class="input-wrapper">
                    <i class="pi pi-map-marker input-icon"></i>
                    <input
                      pInputText
                      id="street"
                      formControlName="street"
                      placeholder="Avenue des Champs-Élysées"
                      [class.input-error]="isFieldInvalid('street')"
                    />
                  </div>
                  <small *ngIf="isFieldInvalid('street')" class="error-message">
                    <i class="pi pi-exclamation-circle"></i>
                    Rue requise
                  </small>
                </div>

                <div class="form-field">
                  <label for="postal_code">Code postal *</label>
                  <div class="input-wrapper">
                    <i class="pi pi-inbox input-icon"></i>
                    <input
                      pInputText
                      id="postal_code"
                      formControlName="postal_code"
                      placeholder="75008"
                      maxlength="5"
                      [class.input-error]="isFieldInvalid('postal_code')"
                    />
                  </div>
                  <small *ngIf="isFieldInvalid('postal_code')" class="error-message">
                    <i class="pi pi-exclamation-circle"></i>
                    Code postal requis
                  </small>
                </div>

                <div class="form-field">
                  <label for="city">Ville *</label>
                  <div class="input-wrapper">
                    <i class="pi pi-building input-icon"></i>
                    <input
                      pInputText
                      id="city"
                      formControlName="city"
                      placeholder="Paris"
                      [class.input-error]="isFieldInvalid('city')"
                    />
                  </div>
                  <small *ngIf="isFieldInvalid('city')" class="error-message">
                    <i class="pi pi-exclamation-circle"></i>
                    Ville requise
                  </small>
                </div>

                <div class="form-field full-width">
                  <label for="country">Pays *</label>
                  <p-select
                    id="country"
                    formControlName="country"
                    [options]="countries"
                    placeholder="Sélectionnez un pays"
                    [style]="{'width': '100%'}"
                    [class.input-error]="isFieldInvalid('country')"
                  ></p-select>
                  <small *ngIf="isFieldInvalid('country')" class="error-message">
                    <i class="pi pi-exclamation-circle"></i>
                    Pays requis
                  </small>
                </div>
              </div>
            </div>

            <!-- Step 3: Contact -->
            <div *ngIf="currentStep === 2" class="step-content" @fadeIn>
              <div class="step-header">
                <i class="pi pi-phone step-icon"></i>
                <h2>Coordonnées de contact</h2>
                <p>Comment vos clients peuvent-ils vous joindre ?</p>
              </div>

              <div class="form-grid">
                <div class="form-field full-width">
                  <label for="email">Email professionnel *</label>
                  <div class="input-wrapper">
                    <i class="pi pi-envelope input-icon"></i>
                    <input
                      pInputText
                      id="email"
                      type="email"
                      formControlName="email"
                      placeholder="contact@entreprise.fr"
                      [class.input-error]="isFieldInvalid('email')"
                    />
                  </div>
                  <small *ngIf="isFieldInvalid('email')" class="error-message">
                    <i class="pi pi-exclamation-circle"></i>
                    Email valide requis
                  </small>
                </div>

                <div class="form-field full-width">
                  <label for="phone_number">Téléphone *</label>
                  <div class="input-wrapper">
                    <i class="pi pi-phone input-icon"></i>
                    <input
                      pInputText
                      id="phone_number"
                      formControlName="phone_number"
                      placeholder="+33 1 23 45 67 89"
                      [class.input-error]="isFieldInvalid('phone_number')"
                    />
                  </div>
                  <small *ngIf="isFieldInvalid('phone_number')" class="error-message">
                    <i class="pi pi-exclamation-circle"></i>
                    Téléphone requis
                  </small>
                </div>
              </div>
            </div>

            <!-- Step 4: Activité & Logo -->
            <div *ngIf="currentStep === 3" class="step-content" @fadeIn>
              <div class="step-header">
                <i class="pi pi-briefcase step-icon"></i>
                <h2>Activité & Personnalisation</h2>
                <p>Dernière étape pour finaliser votre profil</p>
              </div>

              <div class="form-grid">
                <div class="form-field full-width">
                  <label for="activity_category">Catégorie d'activité *</label>
                  <p-select
                    id="activity_category"
                    formControlName="activity_category"
                    [options]="activityCategories"
                    placeholder="Sélectionnez votre secteur d'activité"
                    [style]="{'width': '100%'}"
                    [class.input-error]="isFieldInvalid('activity_category')"
                  ></p-select>
                  <small *ngIf="isFieldInvalid('activity_category')" class="error-message">
                    <i class="pi pi-exclamation-circle"></i>
                    Catégorie d'activité requise
                  </small>
                </div>

                <div class="form-field full-width">
                  <label for="logo_url">Logo de l'entreprise (optionnel)</label>
                  <div class="upload-wrapper">
                    <p-fileUpload
                      mode="basic"
                      chooseLabel="Choisir un logo"
                      [auto]="false"
                      accept="image/*"
                      [maxFileSize]="1000000"
                      (onSelect)="onLogoUpload($event)"
                      [customUpload]="true"
                    ></p-fileUpload>
                    <small class="helper-text">
                      <i class="pi pi-info-circle"></i>
                      Format: PNG, JPG - Taille max: 1 MB
                    </small>
                  </div>
                  <div *ngIf="logoPreview" class="logo-preview">
                    <img [src]="logoPreview" alt="Logo preview" />
                    <button type="button" class="remove-logo" (click)="removeLogo()">
                      <i class="pi pi-times"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </form>

          <!-- Navigation Buttons -->
          <div class="step-actions">
            <button
              pButton
              pRipple
              type="button"
              label="Précédent"
              icon="pi pi-arrow-left"
              [disabled]="currentStep === 0"
              (click)="previousStep()"
              class="secondary-btn"
              *ngIf="currentStep > 0"
            ></button>
            
            <div class="flex-spacer"></div>

            <button
              pButton
              pRipple
              type="button"
              [label]="currentStep === 3 ? 'Terminer' : 'Suivant'"
              [icon]="currentStep === 3 ? 'pi pi-check' : 'pi pi-arrow-right'"
              iconPos="right"
              (click)="nextStep()"
              [disabled]="!isCurrentStepValid()"
              [loading]="isLoading"
              class="primary-btn"
            ></button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh;
      background: linear-gradient(135deg, var(--primary-50) 0%, var(--gray-50) 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .onboarding-container {
      width: 100%;
      max-width: 900px;
      background: #ffffff;
      border-radius: 20px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
      overflow: hidden;
    }

    .onboarding-header {
      background: linear-gradient(135deg, var(--primary-500) 0%, var(--primary-700) 100%);
      padding: 48px;
      text-align: center;
      color: #ffffff;
      position: relative;
      overflow: hidden;
    }

    .onboarding-header::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -50%;
      width: 100%;
      height: 100%;
      background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
      border-radius: 50%;
    }

    .brand-logo {
      width: 64px;
      height: 64px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 16px;
      backdrop-filter: blur(10px);
      position: relative;
      z-index: 1;
    }

    .brand-logo i {
      font-size: 2rem;
      color: #ffffff;
    }

    .onboarding-header h1 {
      font-size: 1.75rem;
      font-weight: 600;
      margin: 0 0 8px 0;
      position: relative;
      z-index: 1;
    }

    .onboarding-header p {
      margin: 0;
      opacity: 0.9;
      font-size: 0.9375rem;
      position: relative;
      z-index: 1;
    }

    .steps-wrapper {
      padding: 32px 48px;
      background: var(--gray-50);
      border-bottom: 1px solid var(--gray-200);
    }

    :host ::ng-deep .p-steps {
      background: transparent;
    }

    :host ::ng-deep .p-steps .p-steps-item .p-menuitem-link {
      background: transparent;
      padding: 1rem 0.5rem;
    }

    :host ::ng-deep .p-steps .p-steps-item.p-highlight .p-steps-number {
      background: var(--primary-500);
      color: #ffffff;
    }

    :host ::ng-deep .p-steps .p-steps-item.p-highlight .p-steps-title {
      color: var(--primary-600);
      font-weight: 600;
    }

    .form-content {
      padding: 48px;
    }

    .step-content {
      animation: fadeIn 0.3s ease-in-out;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .step-header {
      text-align: center;
      margin-bottom: 32px;
    }

    .step-icon {
      width: 56px;
      height: 56px;
      background: linear-gradient(135deg, var(--primary-500), var(--primary-600));
      color: #ffffff;
      border-radius: 16px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      margin-bottom: 16px;
    }

    .step-header h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 8px 0;
    }

    .step-header p {
      color: var(--gray-500);
      margin: 0;
      font-size: 0.9375rem;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 24px;
      margin-bottom: 32px;
    }

    .form-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .form-field.full-width {
      grid-column: span 2;
    }

    .form-field label {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--gray-700);
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }

    .input-icon {
      position: absolute;
      left: 14px;
      color: var(--gray-400);
      font-size: 1rem;
      z-index: 1;
    }

    .input-wrapper input {
      width: 100%;
      padding: 12px 14px 12px 44px;
      border: 1px solid var(--gray-300);
      border-radius: 10px;
      font-size: 0.9375rem;
      background-color: var(--gray-50);
      transition: all 0.2s ease;
      color: var(--gray-800);
    }

    .input-wrapper input:focus {
      outline: none;
      border-color: var(--primary-500);
      background-color: #ffffff;
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    .input-wrapper input::placeholder {
      color: var(--gray-400);
    }

    .input-wrapper input.input-error,
    :host ::ng-deep .p-dropdown.input-error,
    :host ::ng-deep .p-inputnumber.input-error {
      border-color: #ef4444;
    }

    .input-wrapper input.input-error:focus {
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }

    :host ::ng-deep .p-dropdown,
    :host ::ng-deep .p-inputnumber {
      width: 100%;
    }

    :host ::ng-deep .p-dropdown .p-dropdown-label,
    :host ::ng-deep .p-inputnumber input {
      padding: 12px 14px;
      border: 1px solid var(--gray-300);
      border-radius: 10px;
      font-size: 0.9375rem;
      background-color: var(--gray-50);
    }

    :host ::ng-deep .p-dropdown:not(.p-disabled):hover,
    :host ::ng-deep .p-inputnumber:not(.p-disabled):hover input {
      border-color: var(--primary-500);
    }

    :host ::ng-deep .p-dropdown:not(.p-disabled).p-focus,
    :host ::ng-deep .p-inputnumber input:focus {
      outline: none;
      border-color: var(--primary-500);
      background-color: #ffffff;
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    .error-message {
      display: flex;
      align-items: center;
      gap: 6px;
      color: #ef4444;
      font-size: 0.8125rem;
    }

    .error-message i {
      font-size: 0.75rem;
    }

    .upload-wrapper {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .helper-text {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--gray-500);
      font-size: 0.8125rem;
    }

    .helper-text i {
      font-size: 0.75rem;
    }

    .logo-preview {
      position: relative;
      display: inline-block;
      margin-top: 16px;
    }

    .logo-preview img {
      width: 120px;
      height: 120px;
      object-fit: contain;
      border: 2px solid var(--gray-200);
      border-radius: 12px;
      padding: 8px;
      background: var(--gray-50);
    }

    .remove-logo {
      position: absolute;
      top: -8px;
      right: -8px;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: #ef4444;
      color: #ffffff;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
    }

    .remove-logo:hover {
      background: #dc2626;
      transform: scale(1.1);
    }

    .step-actions {
      display: flex;
      align-items: center;
      gap: 12px;
      padding-top: 24px;
      border-top: 1px solid var(--gray-200);
    }

    .flex-spacer {
      flex: 1;
    }

    .primary-btn {
      padding: 12px 32px;
      background-color: var(--primary-500);
      border: none;
      border-radius: 10px;
      font-size: 0.9375rem;
      font-weight: 600;
      color: #ffffff;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .primary-btn:hover:not(:disabled) {
      background-color: var(--primary-600);
    }

    .primary-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .secondary-btn {
      padding: 12px 32px;
      background-color: transparent;
      border: 1px solid var(--gray-300);
      border-radius: 10px;
      font-size: 0.9375rem;
      font-weight: 600;
      color: var(--gray-700);
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .secondary-btn:hover:not(:disabled) {
      background-color: var(--gray-50);
      border-color: var(--gray-400);
    }

    .secondary-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    @media (max-width: 768px) {
      .onboarding-header {
        padding: 32px 24px;
      }

      .steps-wrapper {
        padding: 24px;
      }

      .form-content {
        padding: 32px 24px;
      }

      .form-grid {
        grid-template-columns: 1fr;
        gap: 20px;
      }

      .form-field.full-width,
      .form-field {
        grid-column: span 1;
      }

      :host ::ng-deep .p-steps .p-steps-item .p-menuitem-link {
        padding: 0.5rem;
      }

      :host ::ng-deep .p-steps .p-steps-title {
        font-size: 0.75rem;
      }
    }
  `]
})
export class OnboardingComponent implements OnInit {
  onboardingForm: FormGroup;
  currentStep = 0;
  isLoading = false;
  logoPreview: string | null = null;
  logoFile: File | null = null;

  steps: MenuItem[] = [
    { label: 'Informations légales' },
    { label: 'Adresse' },
    { label: 'Contact' },
    { label: 'Activité' }
  ];

  legalForms = [
    { label: 'Auto-entrepreneur / Micro-entreprise', value: 'auto-entrepreneur' },
    { label: 'EURL (Entreprise Unipersonnelle à Responsabilité Limitée)', value: 'eurl' },
    { label: 'SARL (Société à Responsabilité Limitée)', value: 'sarl' },
    { label: 'SAS (Société par Actions Simplifiée)', value: 'sas' },
    { label: 'SASU (Société par Actions Simplifiée Unipersonnelle)', value: 'sasu' },
    { label: 'SA (Société Anonyme)', value: 'sa' },
    { label: 'SNC (Société en Nom Collectif)', value: 'snc' },
    { label: 'Autre', value: 'autre' }
  ];

  countries = [
    { label: 'France', value: 'FR' },
    { label: 'Belgique', value: 'BE' },
    { label: 'Suisse', value: 'CH' },
    { label: 'Luxembourg', value: 'LU' },
    { label: 'Canada', value: 'CA' },
    { label: 'Autre', value: 'other' }
  ];

  activityCategories = [
    { label: 'Conseil et prestations de services', value: 'conseil-services' },
    { label: 'Informatique et développement', value: 'informatique' },
    { label: 'Commerce et vente', value: 'commerce' },
    { label: 'Artisanat', value: 'artisanat' },
    { label: 'Bâtiment et travaux', value: 'batiment' },
    { label: 'Santé et bien-être', value: 'sante' },
    { label: 'Formation et éducation', value: 'formation' },
    { label: 'Communication et marketing', value: 'communication' },
    { label: 'Transport et logistique', value: 'transport' },
    { label: 'Restauration et hôtellerie', value: 'restauration' },
    { label: 'Immobilier', value: 'immobilier' },
    { label: 'Autre', value: 'autre' }
  ];

  private messageService = inject(MessageService);

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private companyService: CompanyService
  ) {
    this.onboardingForm = this.fb.group({
      // Step 1: Informations légales
      legal_form: ['', Validators.required],
      siret: ['', [Validators.required, Validators.pattern(/^\d{14}$/)]],
      capital: [null],
      tva_intracom: [''],
      rcs: [''],
      rcs_city: [''],
      rm: [''],
      
      // Step 2: Adresse
      street_number: [''],
      street: ['', Validators.required],
      postal_code: ['', Validators.required],
      city: ['', Validators.required],
      country: ['FR', Validators.required],
      
      // Step 3: Contact
      email: ['', [Validators.required, Validators.email]],
      phone_number: ['', Validators.required],
      
      // Step 4: Activité & Logo
      activity_category: ['', Validators.required],
      logo_url: ['']
    });
  }

  ngOnInit(): void {
    // Optionnel: récupérer les données actuelles de l'entreprise si déjà partiellement remplies
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.onboardingForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onStepChange(index: number): void {
    // Permettre de naviguer uniquement vers les étapes précédentes ou si l'étape actuelle est valide
    if (index < this.currentStep || this.isCurrentStepValid()) {
      this.currentStep = index;
    }
  }

  isCurrentStepValid(): boolean {
    let fieldsToValidate: string[] = [];

    switch (this.currentStep) {
      case 0:
        fieldsToValidate = ['legal_form', 'siret'];
        break;
      case 1:
        fieldsToValidate = ['street', 'postal_code', 'city', 'country'];
        break;
      case 2:
        fieldsToValidate = ['email', 'phone_number'];
        break;
      case 3:
        fieldsToValidate = ['activity_category'];
        break;
    }

    return fieldsToValidate.every(field => {
      const control = this.onboardingForm.get(field);
      return control && control.valid;
    });
  }

  nextStep(): void {
    if (!this.isCurrentStepValid()) {
      this.markCurrentStepAsTouched();
      return;
    }

    if (this.currentStep < 3) {
      this.currentStep++;
    } else {
      this.submitOnboarding();
    }
  }

  previousStep(): void {
    if (this.currentStep > 0) {
      this.currentStep--;
    }
  }

  markCurrentStepAsTouched(): void {
    let fieldsToMark: string[] = [];

    switch (this.currentStep) {
      case 0:
        fieldsToMark = ['legal_form', 'siret', 'capital', 'tva_intracom', 'rcs', 'rcs_city', 'rm'];
        break;
      case 1:
        fieldsToMark = ['street_number', 'street', 'postal_code', 'city', 'country'];
        break;
      case 2:
        fieldsToMark = ['email', 'phone_number'];
        break;
      case 3:
        fieldsToMark = ['activity_category'];
        break;
    }

    fieldsToMark.forEach(field => {
      this.onboardingForm.get(field)?.markAsTouched();
    });
  }

  onLogoUpload(event: any): void {
    const file = event.files ? event.files[0] : event.currentFiles[0];
    if (file) {
      // Stocker le fichier pour l'upload
      this.logoFile = file;
      
      // Créer une preview pour l'affichage
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.logoPreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  removeLogo(): void {
    this.logoPreview = null;
    this.logoFile = null;
    this.onboardingForm.patchValue({ logo_url: '' });
  }

  submitOnboarding(): void {
    if (this.onboardingForm.valid) {
      this.isLoading = true;

      // Récupérer directement depuis localStorage (pas d'appel API inutile)
      const company = this.companyService.getCurrentCompanyFromStorage();
      
      if (!company || !company.id) {
        console.error('Aucune entreprise trouvée pour l\'utilisateur');
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Aucune entreprise trouvée pour l\'utilisateur'
        });
        this.isLoading = false;
        return;
      }

      const companyData: Partial<Company> = {
        ...this.onboardingForm.value,
        status: 'active'
      };

      // Retirer logo_url des données si on a un fichier à uploader
      if (this.logoFile) {
        delete companyData.logo_url;
      }

      this.companyService.updateCompanyById(company.id, companyData, this.logoFile || undefined).subscribe({
        next: (updatedCompany) => {
          console.log('Onboarding completed successfully:', updatedCompany);
          // Mettre à jour le localStorage avec les nouvelles données
          localStorage.setItem('currentCompany', JSON.stringify(updatedCompany));
          this.isLoading = false;
          // Rediriger vers la page de succès
          this.router.navigate(['/onboarding/success']);
        },
        error: (error) => {
          console.error('Error completing onboarding:', error);
          this.isLoading = false;
          
          // Mapping des erreurs backend vers des messages en français
          const errorMessage = this.getErrorMessage(error);
          
          this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: errorMessage
          });
        }
      });
    } else {
      this.markCurrentStepAsTouched();
    }
  }

  /**
   * Mappe les codes d'erreur backend vers des messages en français
   */
  private getErrorMessage(error: any): string {
    // Vérifier si l'erreur contient un code d'erreur spécifique
    const errorCode = error?.error?.error || error?.error;
    
    // Mapping des erreurs métier
    const errorMessages: { [key: string]: string } = {
      'COMPANY_SIRET_ALREADY_EXISTS': 'Une company avec un numéro de siret similaire existe déjà',
      'COMPANY_ALREADY_EXISTS': 'Une company avec un numéro de siret similaire existe déjà', // Fallback pour compatibilité
      'COMPANY_NOT_FOUND': 'Entreprise non trouvée',
      'COMPANY_UPDATE_FAILED': 'Erreur lors de la mise à jour de l\'entreprise',
      'COMPANY_CREATION_FAILED': 'Erreur lors de la création de l\'entreprise',
      'VALIDATION_ERROR': 'Erreur de validation'
    };

    // Si on trouve un message spécifique, l'utiliser
    if (errorCode && errorMessages[errorCode]) {
      return errorMessages[errorCode];
    }

    // Gérer les erreurs de validation formatées par le filtre
    // Le filtre retourne soit un objet simple avec error/message, soit un objet avec errors[]
    if (error?.error?.message && errorCode) {
      // Erreur formatée par le filtre (format cohérent)
      return error.error.message;
    }

    if (error?.error?.errors && Array.isArray(error.error.errors)) {
      // Plusieurs erreurs de validation
      const firstError = error.error.errors[0];
      return firstError?.message || 'Erreur de validation';
    }

    // Gérer les erreurs de validation classiques (format class-validator)
    if (error?.error?.message && Array.isArray(error.error.message)) {
      // Prendre le premier message d'erreur
      return error.error.message[0];
    }

    // Sinon, utiliser le message de l'erreur si disponible
    if (error?.error?.message && typeof error.error.message === 'string') {
      return error.error.message;
    }

    // Message par défaut
    return 'Une erreur est survenue lors de la soumission du formulaire';
  }
}

