import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { ToastModule } from 'primeng/toast';
import { FileUploadModule } from 'primeng/fileupload';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { MessageService } from 'primeng/api';
import { CompanyService } from '../../services/company.service';
import { Company } from '../../models/company.model';

@Component({
  selector: 'app-company-edit',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule,
    RippleModule,
    ToastModule,
    FileUploadModule,
    SelectModule,
    InputNumberModule
  ],
  providers: [MessageService],
  template: `
    <p-toast position="top-right" [life]="4000"></p-toast>
    
    <div class="company-edit-page">
      <div class="page-header">
        <button type="button" class="back-button" (click)="goBack()" aria-label="Retour">
          <i class="pi pi-arrow-left"></i>
        </button>
        <div>
          <h1 class="page-title">Modifier l'entreprise</h1>
          <p class="page-subtitle">Mettez à jour les informations de votre entreprise</p>
        </div>
      </div>

      <div class="company-edit-card">
        <form [formGroup]="companyForm" (ngSubmit)="onSubmit()">
          <div class="form-grid">
            <div class="form-field full-width">
              <label for="name">Nom de l'entreprise *</label>
              <div class="input-wrapper">
                <i class="pi pi-building input-icon"></i>
                <input
                  pInputText
                  id="name"
                  formControlName="name"
                  placeholder="Nom de l'entreprise"
                  [class.input-error]="isFieldInvalid('name')"
                />
              </div>
              <small *ngIf="isFieldInvalid('name')" class="error-message">
                <i class="pi pi-exclamation-circle"></i>
                Le nom est requis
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
                  placeholder="14 chiffres"
                  maxlength="14"
                  [disabled]="true"
                  class="disabled-input"
                />
              </div>
              <small class="helper-text">
                <i class="pi pi-info-circle"></i>
                Le SIRET ne peut pas être modifié
              </small>
            </div>

            <div class="form-field">
              <label for="legal_form">Forme juridique</label>
              <p-select
                id="legal_form"
                formControlName="legal_form"
                [options]="legalForms"
                placeholder="Sélectionnez une forme juridique"
                [style]="{'width': '100%'}"
              ></p-select>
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
              <label for="tva_intracom">N° TVA Intracommunautaire</label>
              <div class="input-wrapper">
                <i class="pi pi-hashtag input-icon"></i>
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

            <div class="form-field full-width">
              <label for="activity_category">Catégorie d'activité</label>
              <p-select
                id="activity_category"
                formControlName="activity_category"
                [options]="activityCategories"
                placeholder="Sélectionnez votre secteur d'activité"
                [style]="{'width': '100%'}"
              ></p-select>
            </div>

            <div class="form-field">
              <label for="email">Email *</label>
              <div class="input-wrapper">
                <i class="pi pi-envelope input-icon"></i>
                <input
                  pInputText
                  id="email"
                  type="email"
                  formControlName="email"
                  placeholder="contact@entreprise.com"
                  [class.input-error]="isFieldInvalid('email')"
                />
              </div>
              <small *ngIf="isFieldInvalid('email')" class="error-message">
                <i class="pi pi-exclamation-circle"></i>
                Email requis et valide
              </small>
            </div>

            <div class="form-field">
              <label for="phone_number">Téléphone</label>
              <div class="input-wrapper">
                <i class="pi pi-phone input-icon"></i>
                <input
                  pInputText
                  id="phone_number"
                  formControlName="phone_number"
                  placeholder="+33 1 23 45 67 89"
                />
              </div>
            </div>

            <div class="form-section-title">Adresse</div>

            <div class="form-row-address">
              <div class="form-field form-field-small">
                <label for="street_number">N°</label>
                <input
                  pInputText
                  id="street_number"
                  formControlName="street_number"
                  placeholder="123"
                />
              </div>

              <div class="form-field form-field-large">
                <label for="street">Rue</label>
                <input
                  pInputText
                  id="street"
                  formControlName="street"
                  placeholder="Rue de la République"
                />
              </div>
            </div>

            <div class="form-field">
              <label for="postal_code">Code postal</label>
              <input
                pInputText
                id="postal_code"
                formControlName="postal_code"
                placeholder="75001"
              />
            </div>

            <div class="form-field">
              <label for="city">Ville</label>
              <input
                pInputText
                id="city"
                formControlName="city"
                placeholder="Paris"
              />
            </div>

            <div class="form-field">
              <label for="country">Pays</label>
              <div class="input-wrapper">
                <i class="pi pi-globe input-icon"></i>
                <input
                  pInputText
                  id="country"
                  formControlName="country"
                  placeholder="FR"
                />
              </div>
            </div>

            <div class="form-field full-width">
              <label for="logo_url">Logo de l'entreprise</label>
              <div class="file-upload-wrapper">
                <p-fileUpload
                  mode="advanced"
                  [auto]="false"
                  [customUpload]="true"
                  accept="image/*"
                  [maxFileSize]="2097152"
                  [fileLimit]="1"
                  chooseLabel="Choisir un logo"
                  cancelLabel="Annuler"
                  [showUploadButton]="false"
                  [showCancelButton]="false"
                  (onSelect)="onLogoSelect($event)"
                  (onError)="onUploadError($event)"
                  [style]="{'width': '100%'}"
                ></p-fileUpload>
                
                <div *ngIf="companyForm.get('logo_url')?.value" class="logo-preview">
                  <img [src]="companyForm.get('logo_url')?.value" alt="Aperçu" (error)="onImageError($event)" />
                  <button type="button" class="remove-image-btn" (click)="removeImage()">
                    <i class="pi pi-times"></i>
                  </button>
                </div>
              </div>
              <small *ngIf="uploadError" class="error-message">
                <i class="pi pi-exclamation-circle"></i>
                {{ uploadError }}
              </small>
              <small class="helper-text">
                <i class="pi pi-info-circle"></i>
                Format: PNG, JPG - Taille max: 2 MB
              </small>
            </div>
          </div>

          <div class="form-actions">
            <button
              pButton
              pRipple
              type="button"
              label="Annuler"
              icon="pi pi-times"
              (click)="onCancel()"
              class="secondary-btn"
            ></button>
            
            <button
              pButton
              pRipple
              type="submit"
              label="Sauvegarder"
              icon="pi pi-check"
              [disabled]="companyForm.invalid || isLoading"
              [loading]="isLoading"
              class="primary-btn"
            ></button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .company-edit-page {
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .page-header {
      margin-bottom: 32px;
      display: flex;
      align-items: flex-start;
      gap: 16px;
    }

    .back-button {
      background: transparent;
      border: 1px solid var(--gray-300);
      border-radius: 8px;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: var(--gray-700);
      transition: all 0.2s ease;
      flex-shrink: 0;
    }

    .back-button:hover {
      background-color: var(--gray-50);
      border-color: var(--gray-400);
      color: var(--primary-600);
    }

    .back-button i {
      font-size: 1rem;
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

    .company-edit-card {
      background: #ffffff;
      border-radius: 12px;
      border: 1px solid var(--gray-200);
      padding: 32px;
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

    .form-field-small {
      grid-column: span 1;
    }

    .form-field-large {
      grid-column: span 1;
    }

    .form-section-title {
      grid-column: span 2;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--gray-700);
      margin-top: 8px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--gray-200);
    }

    .form-row-address {
      grid-column: span 2;
      display: grid;
      grid-template-columns: 100px 1fr;
      gap: 16px;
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

    .form-field:not(:has(.input-wrapper)) input {
      padding: 12px 14px;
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

    input:focus {
      outline: none;
      border-color: var(--primary-500);
      background-color: #ffffff;
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    input::placeholder {
      color: var(--gray-400);
    }

    .input-wrapper input.disabled-input,
    input.disabled-input {
      background-color: var(--gray-100);
      color: var(--gray-600);
      cursor: not-allowed;
    }

    .input-wrapper input.input-error,
    input.input-error {
      border-color: #ef4444;
    }

    .input-wrapper input.input-error:focus,
    input.input-error:focus {
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }

    .helper-text {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--gray-500);
      font-size: 0.8125rem;
      margin-top: 4px;
    }

    .helper-text i {
      font-size: 0.75rem;
    }

    .file-upload-wrapper {
      margin-bottom: 8px;
    }

    :host ::ng-deep .p-fileupload {
      border: 1px solid var(--gray-300);
      border-radius: 10px;
      background-color: var(--gray-50);
    }

    :host ::ng-deep .p-fileupload-buttonbar {
      background: transparent;
      border: none;
      padding: 12px;
    }

    :host ::ng-deep .p-fileupload-content {
      border: none;
      padding: 0;
    }

    :host ::ng-deep .p-button.p-fileupload-choose {
      background-color: var(--primary-500);
      border-color: var(--primary-500);
      padding: 10px 20px;
      font-size: 0.875rem;
    }

    :host ::ng-deep .p-button.p-fileupload-choose:hover {
      background-color: var(--primary-600);
      border-color: var(--primary-600);
    }

    :host ::ng-deep .p-select,
    :host ::ng-deep .p-inputnumber {
      width: 100%;
    }

    :host ::ng-deep .p-select .p-select-label,
    :host ::ng-deep .p-inputnumber input {
      padding: 12px 14px;
      border: 1px solid var(--gray-300);
      border-radius: 10px;
      font-size: 0.9375rem;
      background-color: var(--gray-50);
    }

    :host ::ng-deep .p-select:not(.p-disabled):hover,
    :host ::ng-deep .p-inputnumber:not(.p-disabled):hover input {
      border-color: var(--primary-500);
    }

    :host ::ng-deep .p-select:not(.p-disabled).p-focus,
    :host ::ng-deep .p-inputnumber input:focus {
      outline: none;
      border-color: var(--primary-500);
      background-color: #ffffff;
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    .logo-preview {
      position: relative;
      display: inline-block;
      margin-top: 16px;
    }

    .logo-preview img {
      width: 150px;
      height: 150px;
      object-fit: cover;
      border-radius: 12px;
      border: 3px solid var(--gray-200);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .remove-image-btn {
      position: absolute;
      top: -8px;
      right: -8px;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background-color: #ef4444;
      color: #ffffff;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
    }

    .remove-image-btn:hover {
      background-color: #dc2626;
      transform: scale(1.1);
    }

    .remove-image-btn i {
      font-size: 0.875rem;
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

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding-top: 24px;
      border-top: 1px solid var(--gray-200);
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

    @media (max-width: 768px) {
      .form-grid {
        grid-template-columns: 1fr;
        gap: 20px;
      }

      .form-field.full-width,
      .form-field,
      .form-section-title,
      .form-row-address {
        grid-column: span 1;
      }

      .form-row-address {
        grid-template-columns: 1fr;
      }

      .company-edit-card {
        padding: 24px;
      }

      .form-actions {
        flex-direction: column-reverse;
      }

      .primary-btn,
      .secondary-btn {
        width: 100%;
      }
    }
  `]
})
export class CompanyEditComponent implements OnInit {
  companyForm: FormGroup;
  isLoading = false;
  uploadError: string | null = null;
  companyId: number | null = null;
  private companyService = inject(CompanyService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private location = inject(Location);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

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

  constructor() {
    this.companyForm = this.fb.group({
      name: ['', Validators.required],
      siret: [{ value: '', disabled: true }],
      legal_form: [''],
      capital: [null],
      tva_intracom: [''],
      rcs: [''],
      rcs_city: [''],
      email: ['', [Validators.required, Validators.email]],
      phone_number: [''],
      street_number: [''],
      street: [''],
      postal_code: [''],
      city: [''],
      country: ['FR'],
      activity_category: [''],
      logo_url: ['']
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.companyId = +id;
        this.loadCompany(this.companyId);
      } else {
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'ID de l\'entreprise manquant'
        });
        this.router.navigate(['/dashboard']);
      }
    });
  }

  loadCompany(id: number): void {
    this.isLoading = true;
    this.companyService.getCompanyById(id).subscribe({
      next: (company) => {
        if (company) {
          this.companyForm.patchValue({
            name: company.name || '',
            siret: company.siret || '',
            legal_form: company.legal_form || '',
            capital: company.capital || null,
            tva_intracom: company.tva_intracom || '',
            rcs: company.rcs || '',
            rcs_city: company.rcs_city || '',
            email: company.email || '',
            phone_number: company.phone_number || '',
            street_number: company.street_number || '',
            street: company.street || '',
            postal_code: company.postal_code || '',
            city: company.city || '',
            country: company.country || 'FR',
            activity_category: company.activity_category || '',
            logo_url: company.logo_url || ''
          });
        }
        this.isLoading = false;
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

  isFieldInvalid(fieldName: string): boolean {
    const field = this.companyForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.companyForm.invalid) {
      this.companyForm.markAllAsTouched();
      return;
    }

    if (!this.companyId) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erreur',
        detail: 'ID de l\'entreprise manquant'
      });
      return;
    }

    this.isLoading = true;
    const formValue: any = {};
    
    formValue.name = this.companyForm.value.name;
    formValue.email = this.companyForm.value.email;
    
    if (this.companyForm.value.legal_form?.trim()) {
      formValue.legal_form = this.companyForm.value.legal_form;
    }
    
    if (this.companyForm.value.capital !== null && this.companyForm.value.capital !== undefined && this.companyForm.value.capital !== '') {
      formValue.capital = Number(this.companyForm.value.capital);
    }
    
    if (this.companyForm.value.tva_intracom?.trim()) {
      formValue.tva_intracom = this.companyForm.value.tva_intracom;
    }
    
    if (this.companyForm.value.rcs?.trim()) {
      formValue.rcs = this.companyForm.value.rcs;
    }
    
    if (this.companyForm.value.rcs_city?.trim()) {
      formValue.rcs_city = this.companyForm.value.rcs_city;
    }
    
    if (this.companyForm.value.activity_category?.trim()) {
      formValue.activity_category = this.companyForm.value.activity_category;
    }
    
    if (this.companyForm.value.phone_number?.trim()) {
      formValue.phone_number = this.companyForm.value.phone_number;
    }
    
    if (this.companyForm.value.street_number?.trim()) {
      formValue.street_number = this.companyForm.value.street_number;
    }
    
    if (this.companyForm.value.street?.trim()) {
      formValue.street = this.companyForm.value.street;
    }
    
    if (this.companyForm.value.postal_code?.trim()) {
      formValue.postal_code = this.companyForm.value.postal_code;
    }
    
    if (this.companyForm.value.city?.trim()) {
      formValue.city = this.companyForm.value.city;
    }
    
    if (this.companyForm.value.country?.trim()) {
      formValue.country = this.companyForm.value.country;
    }
    
    if (this.companyForm.value.logo_url?.trim()) {
      formValue.logo_url = this.companyForm.value.logo_url;
    }

    this.companyService.updateCompanyById(this.companyId, formValue).subscribe({
      next: (company) => {
        this.isLoading = false;
        if (company) {
          // Mettre à jour le localStorage avec les nouvelles données
          this.updateLocalStorageCompany(company);
          
          this.messageService.add({
            severity: 'success',
            summary: 'Succès',
            detail: 'Informations de l\'entreprise mises à jour avec succès'
          });
          this.router.navigate(['/company', this.companyId]);
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: 'Une erreur est survenue lors de la mise à jour'
          });
        }
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour de l\'entreprise:', error);
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de mettre à jour les informations de l\'entreprise'
        });
      }
    });
  }

  goBack(): void {
    this.location.back();
  }

  onCancel(): void {
    if (this.companyId) {
      this.router.navigate(['/company', this.companyId]);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }

  onLogoSelect(event: any): void {
    this.uploadError = null;
    const file = event.files ? event.files[0] : event.currentFiles?.[0];
    
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      this.uploadError = 'Le fichier doit être une image';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      const result = e.target?.result as string;
      if (result) {
        this.companyForm.patchValue({ logo_url: result });
      }
    };
    reader.onerror = () => {
      this.uploadError = 'Erreur lors de la lecture du fichier';
    };
    reader.readAsDataURL(file);
  }

  onUploadError(event: any): void {
    this.uploadError = event.error || 'Erreur lors du téléversement du fichier';
  }

  removeImage(): void {
    this.companyForm.patchValue({ logo_url: '' });
    this.uploadError = null;
  }

  private updateLocalStorageCompany(updatedCompany: Company): void {
    try {
      // Mettre à jour currentCompany dans le localStorage
      const currentCompanyStr = localStorage.getItem('currentCompany');
      if (currentCompanyStr) {
        const currentCompany = JSON.parse(currentCompanyStr);
        // Conserver le rôle et autres métadonnées, mais mettre à jour les données de l'entreprise
        const updatedCurrentCompany = {
          ...currentCompany,
          ...updatedCompany
        };
        localStorage.setItem('currentCompany', JSON.stringify(updatedCurrentCompany));
      }

      // Invalider le cache des collaborateurs pour forcer un rafraîchissement
      if (this.companyId) {
        const cacheKey = `company_${this.companyId}_collaborators`;
        localStorage.removeItem(cacheKey);
      }
    } catch (error) {
      console.error('Erreur lors de la mise à jour du localStorage:', error);
    }
  }
}

