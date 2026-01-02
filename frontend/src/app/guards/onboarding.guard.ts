import { Injectable, inject } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable, map, catchError, of } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { CompanyService } from '../services/company.service';

@Injectable({
  providedIn: 'root'
})
export class OnboardingGuard implements CanActivate {
  private authService = inject(AuthService);
  private companyService = inject(CompanyService);

  constructor(private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    // Vérifier d'abord si l'utilisateur est authentifié
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: state.url }
      });
      return false;
    }

    // Récupérer la company actuelle via l'API
    return this.companyService.getCurrentCompany().pipe(
      map((company) => {
        // Si pas de company trouvée
        if (!company) {
          // Si on essaie d'accéder au dashboard sans company, rediriger vers onboarding
          if (state.url.includes('/dashboard')) {
            this.router.navigate(['/onboarding']);
            return false;
          }
          // Autoriser l'accès à l'onboarding
          return true;
        }

        // Si la company a le statut onboarding_pending
        if (company.status === 'onboarding_pending') {
          // Rediriger vers l'onboarding si on essaie d'accéder au dashboard
          if (state.url.includes('/dashboard')) {
            this.router.navigate(['/onboarding']);
            return false;
          }
          // Autoriser l'accès à l'onboarding
          return true;
        }

        // Si la company est active et qu'on essaie d'accéder à l'onboarding
        if (company.status === 'active' && state.url.includes('/onboarding')) {
          this.router.navigate(['/dashboard']);
          return false;
        }

        // Autoriser l'accès par défaut
        return true;
      }),
      catchError((error) => {
        console.error('Erreur dans OnboardingGuard:', error);
        // En cas d'erreur, autoriser l'accès par défaut
        return of(true);
      })
    );
  }
}

