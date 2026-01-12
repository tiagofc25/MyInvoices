import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { catchError, switchMap, throwError } from 'rxjs';

/**
 * Intercepteur HTTP pour ajouter le token d'authentification aux requêtes
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getAccessToken();

  // Ne pas ajouter le token pour les requêtes d'authentification
  if (req.url.includes('/auth/signin') || 
      req.url.includes('/auth/signup') || 
      req.url.includes('/auth/activate')) {
    return next(req);
  }

  // Cloner la requête et ajouter le header Authorization si le token existe
  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(req).pipe(
    catchError((error) => {
      // Si l'erreur est 401 (Non autorisé) et que ce n'est pas une requête de refresh
      if (error.status === 401 && !req.url.includes('/auth/refresh')) {
        // Tenter de rafraîchir le token
        return authService.refreshToken().pipe(
          switchMap(() => {
            // Récupérer le nouveau token et réessayer la requête
            const newToken = authService.getAccessToken();
            if (newToken) {
              req = req.clone({
                setHeaders: {
                  Authorization: `Bearer ${newToken}`
                }
              });
            }
            return next(req);
          }),
          catchError((refreshError) => {
            // Si le refresh échoue, déconnecter l'utilisateur
            authService.logout().subscribe();
            return throwError(() => refreshError);
          })
        );
      }
      
      return throwError(() => error);
    })
  );
};

