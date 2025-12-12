import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    InputTextModule,
    ButtonModule,
    RippleModule
  ],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <!-- Back Link -->
        <a routerLink="/login" class="back-link">
          <i class="pi pi-arrow-left"></i>
          <span>Retour à la connexion</span>
        </a>

        <!-- Icon -->
        <div class="icon-container">
          <i class="pi pi-lock"></i>
        </div>

        <!-- Header -->
        <div class="card-header">
          <h1>Mot de passe oublié ?</h1>
          <p>Pas de panique ! Entrez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.</p>
        </div>

        <!-- Success State -->
        <div *ngIf="emailSent" class="success-state">
          <div class="success-icon">
            <i class="pi pi-check"></i>
          </div>
          <h2>Email envoyé !</h2>
          <p>
            Un email de réinitialisation a été envoyé à
            <strong>{{ forgotForm.get('email')?.value }}</strong>.
            Vérifiez votre boîte de réception.
          </p>
          <div class="success-actions">
            <button
              pButton
              pRipple
              type="button"
              class="p-button-outlined resend-btn"
              (click)="resendEmail()"
              [disabled]="resendCooldown > 0"
            >
              <i class="pi pi-refresh"></i>
              <span *ngIf="resendCooldown === 0">Renvoyer l'email</span>
              <span *ngIf="resendCooldown > 0">Renvoyer dans {{ resendCooldown }}s</span>
            </button>
            <a routerLink="/login" class="back-to-login">
              <i class="pi pi-arrow-left"></i>
              Retour à la connexion
            </a>
          </div>
        </div>

        <!-- Form State -->
        <form *ngIf="!emailSent" [formGroup]="forgotForm" (ngSubmit)="onSubmit()" class="forgot-form">
          <!-- Email Field -->
          <div class="form-field">
            <label for="email">Adresse email</label>
            <div class="input-wrapper">
              <i class="pi pi-envelope input-icon"></i>
              <input
                pInputText
                id="email"
                type="email"
                formControlName="email"
                placeholder="vous@exemple.fr"
                autocomplete="email"
                [class.input-error]="isFieldInvalid('email')"
              />
            </div>
            <small *ngIf="isFieldInvalid('email')" class="error-message">
              <i class="pi pi-exclamation-circle"></i>
              Veuillez entrer une adresse email valide
            </small>
          </div>

          <!-- Submit Button -->
          <button
            pButton
            pRipple
            type="submit"
            [disabled]="forgotForm.invalid || isLoading"
            [loading]="isLoading"
            class="submit-btn"
          >
            <i *ngIf="!isLoading" class="pi pi-send"></i>
            <span>{{ isLoading ? 'Envoi en cours...' : 'Envoyer le lien' }}</span>
          </button>
        </form>

        <!-- Help Text -->
        <div class="help-text" *ngIf="!emailSent">
          <p>
            Vous n'avez pas reçu l'email ?
            Vérifiez vos spams ou
            <a href="mailto:support@myinvoice.com">contactez le support</a>.
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh;
      background-color: var(--gray-50);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .auth-card {
      width: 100%;
      max-width: 440px;
      background: #ffffff;
      border-radius: 20px;
      padding: 40px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      color: var(--gray-500);
      text-decoration: none;
      font-size: 0.875rem;
      margin-bottom: 24px;
      transition: color 0.2s ease;
    }

    .back-link:hover {
      color: var(--primary-600);
    }

    .back-link i {
      font-size: 0.875rem;
    }

    .icon-container {
      width: 72px;
      height: 72px;
      background: linear-gradient(135deg, var(--primary-100) 0%, var(--primary-200) 100%);
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 24px;
    }

    .icon-container i {
      font-size: 2rem;
      color: var(--primary-600);
    }

    .card-header {
      text-align: center;
      margin-bottom: 32px;
    }

    .card-header h1 {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 12px 0;
    }

    .card-header p {
      color: var(--gray-500);
      margin: 0;
      font-size: 0.9375rem;
      line-height: 1.5;
    }

    /* Form Styles */
    .forgot-form {
      display: flex;
      flex-direction: column;
      gap: 20px;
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

    .submit-btn {
      width: 100%;
      padding: 12px 24px;
      background-color: var(--primary-500);
      border: none;
      border-radius: 10px;
      font-size: 0.9375rem;
      font-weight: 600;
      color: #ffffff;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }

    .submit-btn:hover:not(:disabled) {
      background-color: var(--primary-600);
    }

    .submit-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .help-text {
      margin-top: 24px;
      text-align: center;
    }

    .help-text p {
      color: var(--gray-500);
      font-size: 0.8125rem;
      margin: 0;
    }

    .help-text a {
      color: var(--primary-600);
      text-decoration: none;
      font-weight: 500;
    }

    .help-text a:hover {
      text-decoration: underline;
    }

    /* Success State */
    .success-state {
      text-align: center;
    }

    .success-icon {
      width: 64px;
      height: 64px;
      background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
    }

    .success-icon i {
      font-size: 1.75rem;
      color: #059669;
    }

    .success-state h2 {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 12px 0;
    }

    .success-state > p {
      color: var(--gray-600);
      margin: 0 0 28px 0;
      font-size: 0.9375rem;
      line-height: 1.5;
    }

    .success-state strong {
      color: var(--gray-800);
    }

    .success-actions {
      display: flex;
      flex-direction: column;
      gap: 16px;
      align-items: center;
    }

    .resend-btn {
      padding: 10px 20px;
      border-radius: 10px;
      font-size: 0.875rem;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .back-to-login {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--gray-500);
      text-decoration: none;
      font-size: 0.875rem;
      transition: color 0.2s ease;
    }

    .back-to-login:hover {
      color: var(--primary-600);
    }

    /* Responsive */
    @media (max-width: 480px) {
      .auth-card {
        padding: 24px;
      }

      .card-header h1 {
        font-size: 1.25rem;
      }
    }
  `]
})
export class ForgotPasswordComponent {
  forgotForm: FormGroup;
  isLoading = false;
  emailSent = false;
  resendCooldown = 0;

  private cooldownInterval: ReturnType<typeof setInterval> | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router
  ) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.forgotForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.forgotForm.valid) {
      this.isLoading = true;

      // Simulation d'appel API
      setTimeout(() => {
        this.isLoading = false;
        this.emailSent = true;
        this.startCooldown();
      }, 1500);
    } else {
      this.forgotForm.markAllAsTouched();
    }
  }

  resendEmail(): void {
    if (this.resendCooldown > 0) return;

    this.isLoading = true;

    setTimeout(() => {
      this.isLoading = false;
      this.startCooldown();
    }, 1000);
  }

  private startCooldown(): void {
    this.resendCooldown = 60;

    if (this.cooldownInterval) {
      clearInterval(this.cooldownInterval);
    }

    this.cooldownInterval = setInterval(() => {
      this.resendCooldown--;
      if (this.resendCooldown <= 0) {
        if (this.cooldownInterval) {
          clearInterval(this.cooldownInterval);
          this.cooldownInterval = null;
        }
      }
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.cooldownInterval) {
      clearInterval(this.cooldownInterval);
    }
  }
}

