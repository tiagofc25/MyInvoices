import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { RippleModule } from 'primeng/ripple';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../services/auth.service';
import { CompanyService } from '../../services/company.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    CheckboxModule,
    RippleModule,
    ToastModule
  ],
  providers: [MessageService],
  template: `
    <p-toast position="top-right" [life]="4000"></p-toast>
    
    <div class="auth-page">
      <div class="auth-container">
        <!-- Left Panel - Branding -->
        <div class="auth-branding">
          <div class="branding-content">
            <div class="brand-logo">
              <i class="pi pi-file-edit"></i>
            </div>
            <h1>MyInvoice</h1>
            <p>Gérez vos factures simplement et efficacement</p>
            <div class="features-list">
              <div class="feature-item">
                <i class="pi pi-check-circle"></i>
                <span>Création de factures en quelques clics</span>
              </div>
              <div class="feature-item">
                <i class="pi pi-check-circle"></i>
                <span>Suivi des paiements en temps réel</span>
              </div>
              <div class="feature-item">
                <i class="pi pi-check-circle"></i>
                <span>Export PDF professionnel</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Panel - Form -->
        <div class="auth-form-panel">
          <div class="form-container">
            <div class="form-header">
              <h2>Connexion</h2>
              <p>Accédez à votre espace de facturation</p>
            </div>

            <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="auth-form">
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
                    autocomplete="username"
                    [class.input-error]="isFieldInvalid('email')"
                  />
                </div>
                <small *ngIf="isFieldInvalid('email')" class="error-message">
                  <i class="pi pi-exclamation-circle"></i>
                  Email requis et valide
                </small>
              </div>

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
                    autocomplete="current-password"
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
                  Mot de passe requis (min. 6 caractères)
                </small>
              </div>

              <!-- Remember & Forgot -->
              <div class="form-options">
                <div class="remember-me">
                  <p-checkbox
                    formControlName="rememberMe"
                    [binary]="true"
                    inputId="rememberMe"
                  ></p-checkbox>
                  <label for="rememberMe">Se souvenir de moi</label>
                </div>
                <a routerLink="/forgot-password" class="forgot-link">
                  Mot de passe oublié ?
                </a>
              </div>

              <!-- Submit Button -->
              <button
                pButton
                pRipple
                type="submit"
                [disabled]="loginForm.invalid || isLoading"
                [loading]="isLoading"
                class="submit-btn"
              >
                <span *ngIf="!isLoading">Se connecter</span>
                <span *ngIf="isLoading">Connexion en cours...</span>
              </button>
            </form>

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
      max-width: 360px;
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

    .form-options {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .remember-me {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .remember-me label {
      font-size: 0.875rem;
      color: var(--gray-600);
      cursor: pointer;
    }

    .forgot-link {
      font-size: 0.875rem;
      color: var(--primary-600);
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s ease;
    }

    .forgot-link:hover {
      color: var(--primary-700);
      text-decoration: underline;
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

    .divider {
      display: flex;
      align-items: center;
      gap: 16px;
      margin: 24px 0;
    }

    .divider::before,
    .divider::after {
      content: '';
      flex: 1;
      height: 1px;
      background-color: var(--gray-200);
    }

    .divider span {
      font-size: 0.8125rem;
      color: var(--gray-400);
      text-transform: uppercase;
      letter-spacing: 0.5px;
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
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  showPassword = false;
  private returnUrl: string = '/dashboard';

  private authService = inject(AuthService);
  private companyService = inject(CompanyService);
  private messageService = inject(MessageService);
  private route = inject(ActivatedRoute);

  constructor(
    private fb: FormBuilder,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });

    // Récupérer l'URL de retour depuis les query params
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.loginForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;

      const credentials = {
        email: this.loginForm.value.email,
        password: this.loginForm.value.password
      };

      this.authService.signIn(credentials).subscribe({
        next: (response) => {
          console.log('Connexion réussie:', response);
          
          // Récupérer les companies où l'utilisateur est admin
          this.companyService.getCurrentCompany().subscribe({
            next: (company) => {
              if (company) {
                // Company trouvée, vérifier son statut
                localStorage.setItem('currentCompany', JSON.stringify(company));
                
                // Si le statut est onboarding_pending, rediriger vers l'onboarding
                if (company.status === 'onboarding_pending') {
                  this.messageService.add({
                    severity: 'info',
                    summary: 'Onboarding requis',
                    detail: 'Veuillez compléter les informations de votre entreprise',
                    life: 3000
                  });
                  this.router.navigate(['/onboarding']);
                } else {
                  // Entreprise active, rediriger vers le dashboard ou l'URL de retour
                  this.messageService.add({
                    severity: 'success',
                    summary: 'Connexion réussie',
                    detail: `Bienvenue ${company.name}`,
                    life: 3000
                  });
                  
                  if (this.returnUrl && this.returnUrl !== '/dashboard') {
                    this.router.navigateByUrl(this.returnUrl);
                  } else {
                    this.router.navigate(['/dashboard']);
                  }
                }
              } else {
                // Aucune company trouvée, l'utilisateur n'est pas admin d'une company
                // Rediriger vers l'onboarding pour créer une entreprise
                this.messageService.add({
                  severity: 'info',
                  summary: 'Aucune entreprise',
                  detail: 'Veuillez créer votre entreprise',
                  life: 3000
                });
                this.router.navigate(['/onboarding']);
              }
              this.isLoading = false;
            },
            error: (error) => {
              console.error('Erreur lors de la récupération de l\'entreprise:', error);
              this.messageService.add({
                severity: 'warn',
                summary: 'Attention',
                detail: 'Impossible de récupérer les informations de l\'entreprise',
                life: 3000
              });
              // En cas d'erreur, rediriger vers le dashboard par défaut
              this.router.navigateByUrl(this.returnUrl);
              this.isLoading = false;
            }
          });
        },
        error: (error) => {
          console.error('Erreur lors de la connexion:', error);
          this.isLoading = false;
          
          // Extraire le message d'erreur de l'API ou utiliser un message par défaut
          let errorMessage = 'Une erreur est survenue lors de la connexion';
          
          if (error.status === 401) {
            // Utiliser le message de l'API si disponible, sinon message par défaut
            errorMessage = error.error?.message || 'Email ou mot de passe incorrect';
          } else if (error.status === 0) {
            errorMessage = 'Impossible de se connecter au serveur';
          } else if (error.error?.message) {
            errorMessage = error.error.message;
          }
          
          // Afficher le toaster avec l'erreur
          this.messageService.add({
            severity: 'error',
            summary: 'Erreur de connexion',
            detail: errorMessage,
            life: 4000
          });
        }
      });
    } else {
      this.loginForm.markAllAsTouched();
    }
  }
}
