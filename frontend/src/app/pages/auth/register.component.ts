import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { LucideAngularModule, UserPlus } from 'lucide-angular';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, LucideAngularModule],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-4">
      <div class="w-full max-w-md">
      
        <!-- Card -->
        <div class="bg-white rounded-2xl shadow-xl p-8">
          <!-- Logo & Title -->
          <div class="text-center mb-8">
            <div class="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-xl mb-4">
              <lucide-icon [img]="registerIcon" [size]="32" class="text-white"></lucide-icon>
            </div>
            <h1 class="text-3xl font-bold text-gray-900 mb-2">Créer un compte</h1>
            <p class="text-gray-600">Commencez à gérer vos factures facilement</p>
          </div>

          <!-- Form -->
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="space-y-5">
            <!-- Company Name -->
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-gray-700">Nom de l'entreprise</label>
              <input
                type="text"
                formControlName="companyName"
                class="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-50
                      focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                placeholder="Ma Société SARL"
              />
            </div>

            <!-- Email -->
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-gray-700">Adresse email</label>
              <input
                type="email"
                formControlName="email"
                autocomplete="username"
                class="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-50
                      focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                placeholder="contact@masociete.fr"
              />
            </div>


            <!-- Password -->
            <div class="space-y-1.5">
              <label class="block text-sm font-medium text-gray-700">Mot de passe</label>
              <input
                type="password"
                formControlName="password"
                autocomplete="new-password"
                class="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-50
                      focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                placeholder="••••••••"
              />
            </div>


            <!-- Confirm Password -->
              <div class="space-y-1.5">
                <label class="block text-sm font-medium text-gray-700">Confirmer le mot de passe</label>
                <input
                  type="password"
                  formControlName="confirmPassword"
                  autocomplete="new-password"
                  class="w-full px-4 py-3 rounded-lg border border-gray-300 bg-gray-50
                        focus:bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                  placeholder="••••••••"
                />
              </div>


            <!-- Submit Button -->
            <button
              type="submit"
              [disabled]="registerForm.invalid"
              class="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Créer mon compte
            </button>
          </form>

          <!-- Divider -->
          <div class="my-6 flex items-center gap-4">
            <div class="flex-1 border-t border-gray-300"></div>
            <span class="text-sm text-gray-500">ou</span>
            <div class="flex-1 border-t border-gray-300"></div>
          </div>

          <!-- Login Link -->
          <div class="text-center">
            <p class="text-gray-600">
              Déjà un compte ?
              <a routerLink="/login" class="text-primary-600 hover:text-primary-700 font-medium ml-1">
                Se connecter
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  `
})
export class RegisterComponent {
  registerForm: FormGroup;
  registerIcon = UserPlus;
  readonly userPlusIcon = UserPlus;

  constructor(
    private fb: FormBuilder,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      companyName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
      acceptTerms: [false, Validators.requiredTrue]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  passwordMatchValidator(group: FormGroup): { [key: string]: boolean } | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      console.log('Register attempt:', this.registerForm.value);
      this.router.navigate(['/dashboard']);
    }
  }
}