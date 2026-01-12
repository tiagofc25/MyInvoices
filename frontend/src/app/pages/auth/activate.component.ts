import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { ToastModule } from 'primeng/toast';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-activate',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    RippleModule,
    ToastModule,
    ProgressSpinnerModule
  ],
  providers: [MessageService],
  template: `
    <p-toast position="top-right" [life]="5000"></p-toast>
    
    <div class="auth-page">
      <div class="auth-container">
        <!-- Left Panel - Branding -->
        <div class="auth-branding">
          <div class="branding-content">
            <div class="brand-logo">
              <i class="pi pi-user-plus"></i>
            </div>
            <h1>MyInvoice</h1>
            <p>Créez votre mot de passe pour accéder à votre compte</p>
            <div class="features-list">
              <div class="feature-item">
                <i class="pi pi-check-circle"></i>
                <span>Sécurisez votre compte</span>
              </div>
              <div class="feature-item">
                <i class="pi pi-check-circle"></i>
                <span>Accédez à votre espace de facturation</span>
              </div>
              <div class="feature-item">
                <i class="pi pi-check-circle"></i>
                <span>Commencez à facturer</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Panel - Form -->
        <div class="auth-form-panel">
          <div class="form-container" *ngIf="!isCheckingToken">
            <!-- Token Expired Message -->
            <div *ngIf="tokenExpired" class="error-container">
              <div class="error-icon">
                <i class="pi pi-exclamation-triangle"></i>
              </div>
              <h2>Lien expiré</h2>
              <p class="error-description">
                Le lien d'activation que vous avez utilisé a expiré.
              </p>
              <p class="error-description">
                Veuillez contacter l'administrateur de votre organisation pour qu'il vous renvoie un nouveau lien d'activation.
              </p>
              <button
                pButton
                pRipple
                type="button"
                routerLink="/login"
                class="submit-btn"
              >
                <i class="pi pi-arrow-left"></i>
                Retour à la connexion
              </button>
            </div>

            <!-- Token Invalid Message -->
            <div *ngIf="tokenInvalid" class="error-container">
              <div class="error-icon">
                <i class="pi pi-times-circle"></i>
              </div>
              <h2>Lien invalide</h2>
              <p class="error-description">
                Le lien d'activation que vous avez utilisé n'est pas valide.
              </p>
              <p class="error-description">
                Veuillez vérifier que vous avez bien copié l'intégralité du lien depuis l'email reçu.
              </p>
              <button
                pButton
                pRipple
                type="button"
                routerLink="/login"
                class="submit-btn"
              >
                <i class="pi pi-arrow-left"></i>
                Retour à la connexion
              </button>
            </div>

            <!-- Activation Form -->
            <div *ngIf="!tokenExpired && !tokenInvalid">
              <div class="form-header">
                <h2>Créer votre mot de passe</h2>
                <p>Sécurisez votre compte en choisissant un mot de passe fort</p>
              </div>

              <form [formGroup]="activationForm" (ngSubmit)="onSubmit()" class="auth-form">
                <!-- Password Field -->
                <div class="form-field">
                  <label for="password">Mot de passe</label>
                  <div class="input-wrapper">
                    <i class="pi pi-lock input-icon"></i>
                    <input
                      pInputText
                      id="password"
                      [type]="showPassword ? 'text' : 'password'"
                      formControlName="password"
                      placeholder="••••••••"
                      autocomplete="new-password"
                      [class.input-error]="isFieldInvalid('password')"
                    />
                    <button
                      type="button"
                      class="toggle-password"
                      (click)="togglePassword()"
                      tabindex="-1"
                    >
                      <i [class]="showPassword ? 'pi pi-eye-slash' : 'pi pi-eye'"></i>
                    </button>
                  </div>
                  <small *ngIf="isFieldInvalid('password')" class="error-message">
                    <i class="pi pi-exclamation-circle"></i>
                    Le mot de passe doit contenir au moins 8 caractères
                  </small>
                </div>

                <!-- Confirm Password Field -->
                <div class="form-field">
                  <label for="confirmPassword">Confirmer le mot de passe</label>
                  <div class="input-wrapper">
                    <i class="pi pi-lock input-icon"></i>
                    <input
                      pInputText
                      id="confirmPassword"
                      [type]="showConfirmPassword ? 'text' : 'password'"
                      formControlName="confirmPassword"
                      placeholder="••••••••"
                      autocomplete="new-password"
                      [class.input-error]="isFieldInvalid('confirmPassword')"
                    />
                    <button
                      type="button"
                      class="toggle-password"
                      (click)="toggleConfirmPassword()"
                      tabindex="-1"
                    >
                      <i [class]="showConfirmPassword ? 'pi pi-eye-slash' : 'pi pi-eye'"></i>
                    </button>
                  </div>
                  <small *ngIf="isFieldInvalid('confirmPassword')" class="error-message">
                    <i class="pi pi-exclamation-circle"></i>
                    Les mots de passe ne correspondent pas
                  </small>
                </div>

                <!-- Password Requirements -->
                <div class="password-requirements">
                  <p class="requirements-title">Le mot de passe doit contenir :</p>
                  <ul>
                    <li [class.valid]="hasMinLength">
                      <i [class]="hasMinLength ? 'pi pi-check' : 'pi pi-times'"></i>
                      Au moins 8 caractères
                    </li>
                  </ul>
                </div>

                <!-- Submit Button -->
                <button
                  pButton
                  pRipple
                  type="submit"
                  [disabled]="activationForm.invalid || isLoading"
                  [loading]="isLoading"
                  class="submit-btn"
                >
                  <span *ngIf="!isLoading">Créer mon compte</span>
                  <span *ngIf="isLoading">Activation en cours...</span>
                </button>
              </form>
            </div>
          </div>

          <!-- Loading Spinner -->
          <div class="loading-container" *ngIf="isCheckingToken">
            <p-progressSpinner 
              styleClass="custom-spinner"
              strokeWidth="3"
              animationDuration="1s"
            ></p-progressSpinner>
            <p class="loading-text">Vérification du lien d'activation...</p>
          </div>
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

    .auth-container {
      display: flex;
      width: 100%;
      max-width: 1000px;
      min-height: 600px;
      background: #ffffff;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
    }

    /* Left Panel - Branding */
    .auth-branding {
      flex: 1;
      background: linear-gradient(135deg, var(--primary-500) 0%, var(--primary-700) 100%);
      padding: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
    }

    .auth-branding::before {
      content: '';
      position: absolute;
      top: -50%;
      right: -50%;
      width: 100%;
      height: 100%;
      background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);
      border-radius: 50%;
    }

    .branding-content {
      position: relative;
      z-index: 1;
      color: #ffffff;
      text-align: center;
    }

    .brand-logo {
      width: 80px;
      height: 80px;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 24px;
      backdrop-filter: blur(10px);
    }

    .brand-logo i {
      font-size: 2.5rem;
      color: #ffffff;
    }

    .branding-content h1 {
      font-size: 2rem;
      font-weight: 700;
      margin: 0 0 12px 0;
    }

    .branding-content > p {
      font-size: 1rem;
      opacity: 0.9;
      margin: 0 0 40px 0;
    }

    .features-list {
      text-align: left;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .feature-item {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 0.9375rem;
      opacity: 0.95;
    }

    .feature-item i {
      font-size: 1.125rem;
      color: rgba(255, 255, 255, 0.9);
    }

    /* Right Panel - Form */
    .auth-form-panel {
      flex: 1;
      padding: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .form-container {
      width: 100%;
      max-width: 400px;
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 20px;
    }

    .loading-text {
      color: var(--gray-600);
      font-size: 0.9375rem;
    }

    .error-container {
      text-align: center;
      padding: 20px;
    }

    .error-icon {
      width: 80px;
      height: 80px;
      background: rgba(239, 68, 68, 0.1);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 24px;
    }

    .error-icon i {
      font-size: 2.5rem;
      color: #ef4444;
    }

    .error-container h2 {
      font-size: 1.75rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 16px 0;
    }

    .error-description {
      color: var(--gray-600);
      margin: 0 0 12px 0;
      font-size: 0.9375rem;
      line-height: 1.6;
    }

    .form-header {
      margin-bottom: 32px;
    }

    .form-header h2 {
      font-size: 1.75rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 8px 0;
    }

    .form-header p {
      color: var(--gray-500);
      margin: 0;
      font-size: 0.9375rem;
    }

    .auth-form {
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
      padding: 12px 44px 12px 44px;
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

    .toggle-password {
      position: absolute;
      right: 14px;
      background: none;
      border: none;
      color: var(--gray-400);
      cursor: pointer;
      padding: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: color 0.2s ease;
    }

    .toggle-password:hover {
      color: var(--gray-600);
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

    .password-requirements {
      background: var(--gray-50);
      padding: 16px;
      border-radius: 10px;
      border: 1px solid var(--gray-200);
    }

    .requirements-title {
      font-size: 0.8125rem;
      font-weight: 500;
      color: var(--gray-700);
      margin: 0 0 8px 0;
    }

    .password-requirements ul {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .password-requirements li {
      font-size: 0.8125rem;
      color: var(--gray-600);
      display: flex;
      align-items: center;
      gap: 8px;
      transition: color 0.2s ease;
    }

    .password-requirements li.valid {
      color: var(--green-600);
    }

    .password-requirements li i {
      font-size: 0.75rem;
    }

    .password-requirements li.valid i {
      color: var(--green-600);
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

    /* Responsive */
    @media (max-width: 768px) {
      .auth-container {
        flex-direction: column;
        max-width: 100%;
        min-height: auto;
      }

      .auth-branding {
        padding: 32px 24px;
      }

      .features-list {
        display: none;
      }

      .branding-content > p {
        margin-bottom: 0;
      }

      .auth-form-panel {
        padding: 32px 24px;
      }
    }
  `]
})
export class ActivateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private messageService = inject(MessageService);
  private cdr = inject(ChangeDetectorRef);

  activationForm: FormGroup;
  isLoading = false;
  isCheckingToken = true;
  tokenExpired = false;
  tokenInvalid = false;
  showPassword = false;
  showConfirmPassword = false;
  token: string = '';

  constructor() {
    this.activationForm = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  ngOnInit(): void {
    // Récupérer le token depuis l'URL (utilisation de snapshot pour éviter la boucle)
    this.token = this.route.snapshot.queryParams['token'];
    
    if (!this.token) {
      this.tokenInvalid = true;
      this.isCheckingToken = false;
      return;
    }

    // Vérifier le token via le backend
    this.authService.verifyActivationToken(this.token).subscribe({
      next: () => {
        // Token valide, afficher le formulaire
        this.isCheckingToken = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.isCheckingToken = false;
        
        // Vérifier le type d'erreur
        if (error.status === 400) {
          const errorMessage = error.error?.message || '';
          
          if (errorMessage.includes('expiré')) {
            this.tokenExpired = true;
          } else if (errorMessage.includes('invalide') || errorMessage.includes('activé')) {
            this.tokenInvalid = true;
          } else {
            this.tokenInvalid = true;
          }
        } else {
          // Erreur serveur ou autre
          this.tokenInvalid = true;
          this.messageService.add({
            severity: 'error',
            summary: 'Erreur',
            detail: 'Une erreur est survenue lors de la vérification du lien'
          });
        }
        this.cdr.detectChanges();
      }
    });
  }

  passwordMatchValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');

    if (!password || !confirmPassword) {
      return null;
    }

    if (confirmPassword.value === '') {
      return null;
    }

    if (password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }

    return null;
  }

  get hasMinLength(): boolean {
    const password = this.activationForm.get('password')?.value;
    return password && password.length >= 8;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.activationForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onSubmit(): void {
    if (this.activationForm.valid && !this.isLoading) {
      this.isLoading = true;
      const password = this.activationForm.get('password')?.value;

      this.authService.activateAccount({
        token: this.token,
        password: password
      }).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Compte activé',
            detail: 'Votre compte a été activé avec succès ! Vous allez être redirigé...'
          });

          // Rediriger vers le sélecteur de workspace ou le dashboard
          setTimeout(() => {
            this.router.navigate(['/workspace']);
          }, 1500);
        },
        error: (error) => {
          this.isLoading = false;
          
          // Vérifier si le token est expiré
          if (error.status === 400 && error.error?.message?.includes('expiré')) {
            this.tokenExpired = true;
          } else if (error.status === 400 && error.error?.message?.includes('invalide')) {
            this.tokenInvalid = true;
          } else {
            this.messageService.add({
              severity: 'error',
              summary: 'Erreur',
              detail: error.error?.message || 'Une erreur est survenue lors de l\'activation de votre compte'
            });
          }
        }
      });
    }
  }
}

