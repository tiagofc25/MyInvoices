import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { ToastModule } from 'primeng/toast';
import { FileUploadModule } from 'primeng/fileupload';
import { MessageService } from 'primeng/api';
import { ProfileService } from '../../services/profile.service';
import { Profile } from '../../models/profile.model';

@Component({
  selector: 'app-profile-edit',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputTextModule,
    ButtonModule,
    RippleModule,
    ToastModule,
    FileUploadModule
  ],
  providers: [MessageService],
  template: `
    <p-toast position="top-right" [life]="4000"></p-toast>
    
    <div class="profile-edit-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">Modifier le profil</h1>
          <p class="page-subtitle">Mettez à jour vos informations personnelles</p>
        </div>
      </div>

      <div class="profile-edit-card">
        <form [formGroup]="profileForm" (ngSubmit)="onSubmit()">
          <div class="form-grid">
            <div class="form-field">
              <label for="first_name">Prénom</label>
              <div class="input-wrapper">
                <i class="pi pi-user input-icon"></i>
                <input
                  pInputText
                  id="first_name"
                  formControlName="first_name"
                  placeholder="Votre prénom"
                  [class.input-error]="isFieldInvalid('first_name')"
                />
              </div>
              <small *ngIf="isFieldInvalid('first_name')" class="error-message">
                <i class="pi pi-exclamation-circle"></i>
                Prénom invalide
              </small>
            </div>

            <div class="form-field">
              <label for="last_name">Nom</label>
              <div class="input-wrapper">
                <i class="pi pi-user input-icon"></i>
                <input
                  pInputText
                  id="last_name"
                  formControlName="last_name"
                  placeholder="Votre nom"
                  [class.input-error]="isFieldInvalid('last_name')"
                />
              </div>
              <small *ngIf="isFieldInvalid('last_name')" class="error-message">
                <i class="pi pi-exclamation-circle"></i>
                Nom invalide
              </small>
            </div>

            <div class="form-field full-width">
              <label for="phone">Téléphone</label>
              <div class="input-wrapper">
                <i class="pi pi-phone input-icon"></i>
                <input
                  pInputText
                  id="phone"
                  formControlName="phone"
                  placeholder="+33 1 23 45 67 89"
                  [class.input-error]="isFieldInvalid('phone')"
                />
              </div>
              <small *ngIf="isFieldInvalid('phone')" class="error-message">
                <i class="pi pi-exclamation-circle"></i>
                Téléphone invalide
              </small>
            </div>

            <div class="form-field full-width">
              <label for="professional_email">Email professionnel</label>
              <div class="input-wrapper">
                <i class="pi pi-envelope input-icon"></i>
                <input
                  pInputText
                  id="professional_email"
                  type="email"
                  formControlName="professional_email"
                  placeholder="email@entreprise.com"
                  [class.input-error]="isFieldInvalid('professional_email')"
                />
              </div>
              <small *ngIf="isFieldInvalid('professional_email')" class="error-message">
                <i class="pi pi-exclamation-circle"></i>
                Email professionnel invalide
              </small>
            </div>

            <div class="form-field full-width">
              <label for="company_role">Rôle dans l'entreprise</label>
              <div class="input-wrapper">
                <i class="pi pi-briefcase input-icon"></i>
                <input
                  pInputText
                  id="company_role"
                  formControlName="company_role"
                  placeholder="Ex: Développeur, Chef de projet, etc."
                  [class.input-error]="isFieldInvalid('company_role')"
                />
              </div>
              <small *ngIf="isFieldInvalid('company_role')" class="error-message">
                <i class="pi pi-exclamation-circle"></i>
                Rôle invalide
              </small>
            </div>

            <div class="form-field">
              <label for="hire_date">Date d'arrivée dans l'entreprise</label>
              <div class="input-wrapper">
                <i class="pi pi-calendar input-icon"></i>
                <input
                  type="date"
                  id="hire_date"
                  formControlName="hire_date"
                  [class.input-error]="isFieldInvalid('hire_date')"
                  class="date-input"
                />
              </div>
              <small *ngIf="isFieldInvalid('hire_date')" class="error-message">
                <i class="pi pi-exclamation-circle"></i>
                Date invalide
              </small>
            </div>

            <div class="form-field">
              <label for="profile_picture">Photo de profil</label>
              <div class="file-upload-wrapper">
                <p-fileUpload
                  mode="advanced"
                  [auto]="false"
                  [customUpload]="true"
                  accept="image/*"
                  [maxFileSize]="2097152"
                  [fileLimit]="1"
                  chooseLabel="Choisir une photo"
                  cancelLabel="Annuler"
                  [showUploadButton]="false"
                  [showCancelButton]="false"
                  (onSelect)="onProfilePictureSelect($event)"
                  (onError)="onUploadError($event)"
                  [style]="{'width': '100%'}"
                ></p-fileUpload>
                
                <div *ngIf="previewUrl || profileForm.get('profile_picture')?.value" class="profile-picture-preview">
                  <img [src]="previewUrl || profileForm.get('profile_picture')?.value" alt="Aperçu" (error)="onImageError($event)" />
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
              [disabled]="profileForm.invalid || isLoading"
              [loading]="isLoading"
              class="primary-btn"
            ></button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .profile-edit-page {
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .page-header {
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

    .profile-edit-card {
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

    .input-wrapper input.input-error {
      border-color: #ef4444;
    }

    .input-wrapper input.input-error:focus {
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
    }

    .input-wrapper input.date-input {
      padding: 12px 14px 12px 44px;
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

    .profile-picture-preview {
      position: relative;
      display: inline-block;
      margin-top: 16px;
    }

    .profile-picture-preview img {
      width: 150px;
      height: 150px;
      object-fit: cover;
      border-radius: 50%;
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
      .form-field {
        grid-column: span 1;
      }

      .profile-edit-card {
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
export class ProfileEditComponent implements OnInit, OnDestroy {
  profileForm: FormGroup;
  isLoading = false;
  uploadError: string | null = null;
  selectedFile: File | null = null;
  previewUrl: string | null = null;
  private profileService = inject(ProfileService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  constructor() {
    this.profileForm = this.fb.group({
      first_name: [''],
      last_name: [''],
      phone: [''],
      professional_email: ['', [Validators.email]],
      company_role: [''],
      hire_date: [''],
      profile_picture: ['']
    });
  }

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading = true;
    this.profileService.getCurrentProfile().subscribe({
      next: (profile) => {
        if (profile) {
          // Formater la date pour l'input date (format YYYY-MM-DD)
          const hireDate = profile.hire_date 
            ? new Date(profile.hire_date).toISOString().split('T')[0]
            : '';
          
          this.profileForm.patchValue({
            first_name: profile.first_name || '',
            last_name: profile.last_name || '',
            phone: profile.phone || '',
            professional_email: profile.professional_email || '',
            company_role: profile.company_role || '',
            hire_date: hireDate,
            profile_picture: profile.profile_picture || ''
          });
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement du profil:', error);
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de charger le profil'
        });
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.profileForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const formValue: any = {};
    
    // Construire l'objet avec seulement les valeurs non vides
    // Pour hire_date, si vide, ne pas l'inclure (le backend acceptera null/undefined via @IsOptional)
    const hireDate = this.profileForm.value.hire_date;
    if (hireDate && typeof hireDate === 'string' && hireDate.trim() !== '') {
      formValue.hire_date = hireDate;
    }
    
    // Inclure tous les autres champs (même vides) car ils sont acceptés comme chaînes vides
    formValue.first_name = this.profileForm.value.first_name || '';
    formValue.last_name = this.profileForm.value.last_name || '';
    formValue.phone = this.profileForm.value.phone || '';
    
    // Ne pas inclure profile_picture dans formValue si un fichier est sélectionné
    // Le fichier sera envoyé séparément via FormData
    if (!this.selectedFile && this.profileForm.value.profile_picture) {
      formValue.profile_picture = this.profileForm.value.profile_picture;
    }
    
    // Pour les champs optionnels, inclure seulement s'ils ont une valeur
    const professionalEmail = this.profileForm.value.professional_email;
    if (professionalEmail && typeof professionalEmail === 'string' && professionalEmail.trim() !== '') {
      formValue.professional_email = professionalEmail;
    }
    
    const companyRole = this.profileForm.value.company_role;
    if (companyRole && typeof companyRole === 'string' && companyRole.trim() !== '') {
      formValue.company_role = companyRole;
    }

    this.profileService.updateCurrentProfile(formValue, this.selectedFile || undefined).subscribe({
      next: (profile) => {
        this.isLoading = false;
        if (profile) {
          this.messageService.add({
            severity: 'success',
            summary: 'Succès',
            detail: 'Profil mis à jour avec succès'
          });
          this.router.navigate(['/profile']);
        } else {
          this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: 'Une erreur est survenue lors de la mise à jour'
          });
        }
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour du profil:', error);
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de mettre à jour le profil'
        });
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/profile']);
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }

  ngOnDestroy(): void {
    // Nettoyer l'URL d'aperçu pour éviter les fuites mémoire
    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
    }
  }

  onProfilePictureSelect(event: any): void {
    this.uploadError = null;
    // PrimeNG FileUpload peut passer les fichiers dans event.files ou event.currentFiles
    const file = event.files ? event.files[0] : event.currentFiles?.[0];
    
    if (!file) {
      return;
    }

    // Validation du type de fichier
    if (!file.type.startsWith('image/')) {
      this.uploadError = 'Le fichier doit être une image';
      return;
    }

    // Validation de la taille (2 MB max)
    if (file.size > 2097152) {
      this.uploadError = 'Le fichier ne doit pas dépasser 2 MB';
      return;
    }

    // Stocker le fichier
    this.selectedFile = file;

    // Créer une URL d'aperçu locale
    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
    }
    this.previewUrl = URL.createObjectURL(file);
  }

  onUploadError(event: any): void {
    this.uploadError = event.error || 'Erreur lors du téléversement du fichier';
  }

  removeImage(): void {
    this.selectedFile = null;
    if (this.previewUrl) {
      URL.revokeObjectURL(this.previewUrl);
      this.previewUrl = null;
    }
    this.profileForm.patchValue({ profile_picture: '' });
    this.uploadError = null;
  }
}

