import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { LucideAngularModule, LogIn, Eye, EyeOff } from 'lucide-angular';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-4">
      <div class="w-full max-w-md animate-fade-in-up">
        <div class="bg-white rounded-2xl shadow-xl p-8 border border-white/20 backdrop-blur-sm">
          
          <div class="text-center mb-8">
            <h1 class="text-3xl font-bold text-gray-900 mb-2 tracking-tight">Connexion</h1>
            <p class="text-gray-500">Accédez à votre espace de facturation</p>
          </div>

          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="space-y-5">
            
            <div class="space-y-1.5">
              <label for="email" class="block text-sm font-medium text-gray-700">Adresse email</label>
              <div class="relative">
                <input
                  id="email"
                  type="email"
                  formControlName="email"
                  autocomplete="username"
                  class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all duration-200 bg-gray-50 focus:bg-white"
                  [class.border-red-500]="isFieldInvalid('email')"
                  [class.focus:ring-red-200]="isFieldInvalid('email')"
                  placeholder="vous@exemple.fr"
                />
              </div>
              <p *ngIf="isFieldInvalid('email')" class="text-red-600 text-sm flex items-center gap-1 animate-pulse">
                <span>•</span> Email requis et valide
              </p>
            </div>

            <div class="space-y-1.5">
              <div class="flex items-center justify-between">
                <label for="password" class="block text-sm font-medium text-gray-700">Mot de passe</label>
              </div>
              <div class="relative">
                <input
                  id="password"
                  [type]="showPassword ? 'text' : 'password'"
                  formControlName="password"
                  autocomplete="current-password"
                  class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all duration-200 bg-gray-50 focus:bg-white pr-10"
                  [class.border-red-500]="isFieldInvalid('password')"
                  [class.focus:ring-red-200]="isFieldInvalid('password')"
                  placeholder="••••••••"
                />
                
                <button
                  type="button"
                  (click)="togglePassword()"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors focus:outline-none"
                  tabindex="-1"
                >
                  <lucide-icon [img]="showPassword ? eyeOffIcon : eyeIcon" [size]="20"></lucide-icon>
                </button>
              </div>
              <p *ngIf="isFieldInvalid('password')" class="text-red-600 text-sm flex items-center gap-1 animate-pulse">
                <span>•</span> Mot de passe requis (min. 6 caractères)
              </p>
            </div>

            <div class="flex items-center justify-between pt-1">
              <a href="#" class="text-sm text-primary-600 hover:text-primary-700 font-medium hover:underline decoration-2 underline-offset-2">
                Mot de passe oublié ?
              </a>
            </div>

            <button
              type="submit"
              [disabled]="loginForm.invalid || isLoading"
              class=" text-primary-600 w-full py-3 px-4 bg-primary-600 hover:bg-primary-700 font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:shadow-none transform active:scale-[0.98]"
            >
              <lucide-icon *ngIf="isLoading" [size]="20" class="animate-spin"></lucide-icon>
              <span>{{ isLoading ? 'Connexion en cours...' : 'Se connecter' }}</span>
            </button>
          </form>

          <div class="my-8 flex items-center gap-4">
            <div class="flex-1 border-t border-gray-200"></div>
            <span class="text-xs font-medium text-gray-400 uppercase tracking-wider">ou</span>
            <div class="flex-1 border-t border-gray-200"></div>
          </div>

          <div class="text-center">
            <p class="text-gray-600">
              Pas encore de compte ?
              <a routerLink="/register" class="text-primary-600 hover:text-primary-700 font-semibold ml-1 hover:underline decoration-2 underline-offset-2 transition-colors">
                Créer un compte
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `,

})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  showPassword = false;

  readonly loginIcon = LogIn;
  readonly eyeIcon = Eye;
  readonly eyeOffIcon = EyeOff;

  constructor(
    private fb: FormBuilder,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  // Helper pour cleaner le template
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
      console.log('Payload:', this.loginForm.value);

      // Simulation d'appel API
      setTimeout(() => {
        this.isLoading = false;
        this.router.navigate(['/dashboard']);
      }, 1500);
    } else {
      this.loginForm.markAllAsTouched();
    }
  }
}