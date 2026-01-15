import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject, tap, catchError, throwError, switchMap } from 'rxjs';
import { environment } from '../config/environment.config';
import {
  SignInDto,
  SignUpDto,
  AuthTokens,
  RefreshTokenResponse,
  LogoutResponse,
  User,
  ChangePasswordDto,
  ChangePasswordResponse,
  ActivateAccountDto,
  VerifyTokenResponse,
} from '../models';
import { UsersService } from './users.service';
import { CompanyUserService } from './company-user.service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private usersService = inject(UsersService);
  private companyUserService = inject(CompanyUserService);

  private readonly API_URL = `${environment.apiUrl}/auth`;
  private readonly ACCESS_TOKEN_KEY = 'access_token';

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    // Charger l'utilisateur depuis le localStorage au démarrage
    this.loadUserFromStorage();
  }

  /**
   * Connexion de l'utilisateur
   */
  signIn(credentials: SignInDto): Observable<AuthTokens> {
    return this.http
      .post<AuthTokens>(`${this.API_URL}/signin`, credentials, {
        withCredentials: true, // Important pour envoyer/recevoir les cookies
      })
      .pipe(
        tap((response) => {
          this.setAccessToken(response.access_token);

          // Décoder le JWT pour obtenir l'ID utilisateur
          const payload = this.decodeJWT(response.access_token);
          const userId = payload.sub;

          // Récupérer les informations complètes de l'utilisateur de manière asynchrone
          this.usersService.getUserById(userId).subscribe({
            next: (userWithProfile) => {
              if (userWithProfile) {
                const user: User = {
                  id: userWithProfile.id,
                  email: userWithProfile.email,
                  firstName: userWithProfile.profile?.first_name || undefined,
                  lastName: userWithProfile.profile?.last_name || undefined,
                  profile: userWithProfile.profile,
                };
                this.setCurrentUser(user);
              }
            },
            error: (error) => {
              console.error("Erreur lors de la récupération de l'utilisateur:", error);
              // Fallback: utiliser les données du JWT
              this.decodeAndSetUser(response.access_token);
            },
          });
        }),
        catchError((error) => {
          console.error('Erreur lors de la connexion:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Inscription d'un nouvel utilisateur
   */
  signUp(userData: SignUpDto): Observable<any> {
    return this.http.post(`${this.API_URL}/signup`, userData).pipe(
      catchError((error) => {
        console.error("Erreur lors de l'inscription:", error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Rafraîchissement du token d'accès
   */
  refreshToken(): Observable<RefreshTokenResponse> {
    return this.http
      .post<RefreshTokenResponse>(
        `${this.API_URL}/refresh`,
        {},
        {
          withCredentials: true, // Important pour envoyer le refresh_token cookie
        }
      )
      .pipe(
        tap((response) => {
          this.setAccessToken(response.access_token);
        }),
        catchError((error) => {
          console.error('Erreur lors du rafraîchissement du token:', error);
          // Nettoyer les données locales et naviguer vers login
          this.clearAuthData();
          this.router.navigate(['/login']);
          return throwError(() => error);
        })
      );
  }

  /**
   * Déconnexion de l'utilisateur
   */
  logout(): Observable<LogoutResponse> {
    return this.http
      .post<LogoutResponse>(
        `${this.API_URL}/logout`,
        {},
        {
          withCredentials: true,
        }
      )
      .pipe(
        tap(() => {
          this.clearAuthData();
          this.router.navigate(['/login']);
        }),
        catchError((error) => {
          // Même en cas d'erreur, on nettoie les données locales
          this.clearAuthData();
          this.router.navigate(['/login']);
          return throwError(() => error);
        })
      );
  }

  /**
   * Déconnexion de l'utilisateur (alias pour logout)
   */
  signOut(): Observable<LogoutResponse> {
    return this.logout();
  }

  /**
   * Gestion de la réponse d'authentification
   */
  private handleAuthResponse(response: AuthTokens): void {
    this.setAccessToken(response.access_token);
    this.decodeAndSetUser(response.access_token);
  }

  /**
   * Décode le JWT et extrait les informations utilisateur
   */
  private decodeAndSetUser(token: string): void {
    try {
      const payload = this.decodeJWT(token);
      const user: User = {
        id: payload.sub,
        email: payload.email,
        firstName: payload.firstName,
        lastName: payload.lastName,
        isAdmin: payload.isAdmin,
      };
      this.setCurrentUser(user);
    } catch (error) {
      console.error('Erreur lors du décodage du token:', error);
    }
  }

  /**
   * Décode un token JWT (sans vérifier la signature)
   */
  private decodeJWT(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Erreur lors du décodage du JWT:', error);
      return null;
    }
  }

  /**
   * Stocke le token d'accès
   */
  private setAccessToken(token: string): void {
    localStorage.setItem(this.ACCESS_TOKEN_KEY, token);
  }

  /**
   * Récupère le token d'accès
   */
  getAccessToken(): string | null {
    return localStorage.getItem(this.ACCESS_TOKEN_KEY);
  }

  /**
   * Définit l'utilisateur actuel
   */
  private setCurrentUser(user: User): void {
    localStorage.setItem('currentUser', JSON.stringify(user));
    this.currentUserSubject.next(user);
  }

  /**
   * Récupère l'utilisateur actuel
   */
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Charge l'utilisateur depuis le localStorage
   */
  private loadUserFromStorage(): void {
    const token = this.getAccessToken();
    if (token) {
      this.decodeAndSetUser(token);
    }
  }

  /**
   * Vérifie si l'utilisateur est connecté
   */
  isAuthenticated(): boolean {
    const token = this.getAccessToken();
    if (!token) {
      return false;
    }

    // Vérifie si le token n'est pas expiré
    try {
      const payload = this.decodeJWT(token);
      const expirationDate = new Date(payload.exp * 1000);
      return expirationDate > new Date();
    } catch {
      return false;
    }
  }

  /**
   * Nettoie toutes les données d'authentification
   */
  private clearAuthData(): void {
    localStorage.removeItem(this.ACCESS_TOKEN_KEY);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('currentCompany');
    this.currentUserSubject.next(null);
  }

  /**
   * Changement de mot de passe
   */
  changePassword(data: ChangePasswordDto): Observable<ChangePasswordResponse> {
    return this.http
      .post<ChangePasswordResponse>(`${this.API_URL}/change-password`, data, {
        withCredentials: true,
      })
      .pipe(
        catchError((error) => {
          console.error('Erreur lors du changement de mot de passe:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Met à jour le rôle de l'utilisateur dans le workspace actuel
   * @param companyId - L'ID de la company
   * @param userId - L'ID de l'utilisateur
   */
  updateUserRoleInCurrentCompany(companyId: number, userId: number): Observable<void> {
    return new Observable((observer) => {
      this.companyUserService.getUserRoleInCompany(companyId, userId).subscribe({
        next: (roleResponse) => {
          const currentUser = this.getCurrentUser();
          if (currentUser && roleResponse) {
            const updatedUser: User = {
              ...currentUser,
              currentCompanyRole: roleResponse.role,
            };
            this.setCurrentUser(updatedUser);
          }
          observer.next();
          observer.complete();
        },
        error: (error) => {
          console.error('Erreur lors de la récupération du rôle:', error);
          observer.error(error);
        },
      });
    });
  }

  /**
   * Active un compte utilisateur avec un token et un mot de passe
   */
  activateAccount(data: ActivateAccountDto): Observable<AuthTokens> {
    return this.http
      .post<AuthTokens>(`${this.API_URL}/activate`, data, {
        withCredentials: true,
      })
      .pipe(
        tap((response) => {
          this.setAccessToken(response.access_token);

          // Décoder le JWT pour obtenir l'ID utilisateur
          const payload = this.decodeJWT(response.access_token);
          const userId = payload.sub;

          // Récupérer les informations complètes de l'utilisateur de manière asynchrone
          this.usersService.getUserById(userId).subscribe({
            next: (userWithProfile) => {
              if (userWithProfile) {
                const user: User = {
                  id: userWithProfile.id,
                  email: userWithProfile.email,
                  firstName: userWithProfile.profile?.first_name || undefined,
                  lastName: userWithProfile.profile?.last_name || undefined,
                  profile: userWithProfile.profile,
                };
                this.setCurrentUser(user);
              }
            },
            error: (error) => {
              console.error("Erreur lors de la récupération de l'utilisateur:", error);
              this.decodeAndSetUser(response.access_token);
            },
          });
        }),
        catchError((error) => {
          console.error("Erreur lors de l'activation du compte:", error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Vérifie la validité d'un token d'activation
   */
  verifyActivationToken(token: string): Observable<VerifyTokenResponse> {
    return this.http
      .post<VerifyTokenResponse>(`${this.API_URL}/verify-activation-token`, { token })
      .pipe(
        catchError((error) => {
          console.error('Erreur lors de la vérification du token:', error);
          return throwError(() => error);
        })
      );
  }
}
