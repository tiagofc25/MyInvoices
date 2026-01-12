import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { Company } from '../../../../models/company.model';

@Component({
  selector: 'app-edit-company-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    DialogModule,
    InputTextModule
  ],
  template: `
    <p-dialog
      header="Modifier l'entreprise"
      [(visible)]="visible"
      [modal]="true"
      [style]="{ width: '600px' }"
      [draggable]="false"
      [resizable]="false"
      styleClass="company-dialog"
      (onHide)="onCancel()"
    >
      <form [formGroup]="companyForm" class="edit-form">
        <div class="form-row">
          <div class="form-field">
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
        </div>

        <div class="form-row">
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
                [class.input-error]="isFieldInvalid('siret')"
              />
            </div>
            <small *ngIf="isFieldInvalid('siret')" class="error-message">
              <i class="pi pi-exclamation-circle"></i>
              SIRET requis (14 chiffres)
            </small>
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
        </div>

        <div class="form-row">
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
                placeholder="01 23 45 67 89"
              />
            </div>
          </div>
        </div>

        <div class="section-title">Adresse</div>

        <div class="form-row">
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

        <div class="form-row">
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
        </div>
      </form>

      <ng-template #footer>
        <div class="dialog-footer">
          <button pButton label="Annuler" icon="pi pi-times" class="p-button-text" (click)="onCancel()"></button>
          <button pButton label="Enregistrer" icon="pi pi-check" [disabled]="companyForm.invalid || isSaving" [loading]="isSaving" (click)="onSave()"></button>
        </div>
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    .edit-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
      padding-top: 8px;
    }

    .section-title {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--gray-700);
      margin-top: 8px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--gray-200);
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .form-row:has(.form-field-small) {
      grid-template-columns: 100px 1fr;
    }

    .form-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .form-field-large {
      grid-column: span 1;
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

    .form-field:not(.has-icon) input {
      padding: 12px 14px;
    }

    input {
      width: 100%;
      padding: 12px 14px;
      border: 1px solid var(--gray-300);
      border-radius: 10px;
      font-size: 0.9375rem;
      background-color: var(--gray-50);
      transition: all 0.2s ease;
      color: var(--gray-800);
    }

    .input-wrapper input:focus,
    input:focus {
      outline: none;
      border-color: var(--primary-500);
      background-color: #ffffff;
      box-shadow: 0 0 0 3px var(--primary-100);
    }

    .input-wrapper input::placeholder,
    input::placeholder {
      color: var(--gray-400);
    }

    .input-wrapper input.input-error {
      border-color: #ef4444;
    }

    .input-wrapper input.input-error:focus {
      box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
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

    .dialog-footer {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding-top: 16px;
      border-top: 1px solid var(--gray-100);
      margin-top: 8px;
    }

    :host ::ng-deep .company-dialog {
      .p-dialog-header {
        padding: 20px 24px;
        border-bottom: 1px solid var(--gray-100);
      }

      .p-dialog-title {
        font-size: 1.125rem;
        font-weight: 600;
        color: var(--gray-800);
      }

      .p-dialog-content {
        padding: 24px;
      }

      .p-dialog-footer {
        padding: 0 24px 20px;
      }
    }
  `]
})
export class EditCompanyDialogComponent implements OnChanges {
  @Input() visible = false;
  @Input() company: Company | null = null;
  @Input() isSaving = false;

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() save = new EventEmitter<Partial<Company>>();

  companyForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.companyForm = this.fb.group({
      name: ['', Validators.required],
      siret: ['', [Validators.required, Validators.pattern(/^\d{14}$/)]],
      tva_intracom: [''],
      email: ['', [Validators.required, Validators.email]],
      phone_number: [''],
      street_number: [''],
      street: [''],
      postal_code: [''],
      city: ['']
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible'] && this.visible && this.company) {
      this.companyForm.patchValue({
        name: this.company.name || '',
        siret: this.company.siret || '',
        tva_intracom: this.company.tva_intracom || '',
        email: this.company.email || '',
        phone_number: this.company.phone_number || '',
        street_number: this.company.street_number || '',
        street: this.company.street || '',
        postal_code: this.company.postal_code || '',
        city: this.company.city || ''
      });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.companyForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  onSave(): void {
    if (this.companyForm.valid) {
      this.save.emit(this.companyForm.value);
    }
  }

  onCancel(): void {
    this.visible = false;
    this.visibleChange.emit(false);
  }
}

