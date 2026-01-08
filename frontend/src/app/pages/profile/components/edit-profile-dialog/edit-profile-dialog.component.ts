import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';

export interface ProfileData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
}

@Component({
  selector: 'app-edit-profile-dialog',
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
      header="Modifier le profil"
      [(visible)]="visible"
      [modal]="true"
      [style]="{ width: '450px' }"
      [draggable]="false"
      [resizable]="false"
      styleClass="profile-dialog"
      (onHide)="onCancel()"
    >
      <form [formGroup]="profileForm" class="edit-form">
        <div class="form-field">
          <label for="firstName">Prénom</label>
          <div class="input-wrapper">
            <i class="pi pi-user input-icon"></i>
            <input
              pInputText
              id="firstName"
              formControlName="firstName"
              placeholder="Votre prénom"
              [class.input-error]="isFieldInvalid('firstName')"
            />
          </div>
          <small *ngIf="isFieldInvalid('firstName')" class="error-message">
            <i class="pi pi-exclamation-circle"></i>
            Le prénom est requis
          </small>
        </div>

        <div class="form-field">
          <label for="lastName">Nom</label>
          <div class="input-wrapper">
            <i class="pi pi-user input-icon"></i>
            <input
              pInputText
              id="lastName"
              formControlName="lastName"
              placeholder="Votre nom"
              [class.input-error]="isFieldInvalid('lastName')"
            />
          </div>
          <small *ngIf="isFieldInvalid('lastName')" class="error-message">
            <i class="pi pi-exclamation-circle"></i>
            Le nom est requis
          </small>
        </div>

        <div class="form-field">
          <label for="email">Email</label>
          <div class="input-wrapper">
            <i class="pi pi-envelope input-icon"></i>
            <input
              pInputText
              id="email"
              type="email"
              formControlName="email"
              placeholder="votre@email.com"
              [class.input-error]="isFieldInvalid('email')"
            />
          </div>
          <small *ngIf="isFieldInvalid('email')" class="error-message">
            <i class="pi pi-exclamation-circle"></i>
            Email requis et valide
          </small>
        </div>

        <div class="form-field">
          <label for="phone">Téléphone</label>
          <div class="input-wrapper">
            <i class="pi pi-phone input-icon"></i>
            <input
              pInputText
              id="phone"
              formControlName="phone"
              placeholder="06 12 34 56 78"
            />
          </div>
        </div>
      </form>

      <ng-template #footer>
        <div class="dialog-footer">
          <button pButton label="Annuler" icon="pi pi-times" class="p-button-text" (click)="onCancel()"></button>
          <button pButton label="Enregistrer" icon="pi pi-check" [disabled]="profileForm.invalid || isSaving" [loading]="isSaving" (click)="onSave()"></button>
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

    .form-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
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

    :host ::ng-deep .profile-dialog {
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
export class EditProfileDialogComponent implements OnChanges {
  @Input() visible = false;
  @Input() profile: ProfileData | null = null;
  @Input() isSaving = false;

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() save = new EventEmitter<Partial<ProfileData>>();

  profileForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.profileForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['']
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible'] && this.visible && this.profile) {
      this.profileForm.patchValue({
        firstName: this.profile.firstName,
        lastName: this.profile.lastName,
        email: this.profile.email,
        phone: this.profile.phone
      });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.profileForm.get(fieldName);
    return field ? field.invalid && (field.dirty || field.touched) : false;
  }

  onSave(): void {
    if (this.profileForm.valid) {
      this.save.emit(this.profileForm.value);
    }
  }

  onCancel(): void {
    this.visible = false;
    this.visibleChange.emit(false);
  }
}
