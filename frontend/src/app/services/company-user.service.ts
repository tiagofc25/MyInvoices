import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';
import { environment } from '../config/environment.config';

export type CompanyUserRole = 'admin' | 'member' | 'viewer';

export interface UserRoleResponse {
  role: CompanyUserRole | null;
}

export interface CompanyUser {
  id: number;
  email: string;
  role: CompanyUserRole;
  firstName: string | null;
  lastName: string | null;
  createdAt: string;
  isBlocked?: boolean;
  accountStatus?: 'active' | 'pending' | 'suspended';
}

export interface CreateCompanyUserDto {
  email: string;
  role: CompanyUserRole;
}

@Injectable({
  providedIn: 'root'
})
export class CompanyUserService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/company-user`;

  /**
   * Récupère le rôle d'un utilisateur dans une company spécifique
   * @param companyId - L'ID de la company
   * @param userId - L'ID de l'utilisateur
   * @returns Observable<UserRoleResponse>
   */
  getUserRoleInCompany(companyId: number, userId: number): Observable<UserRoleResponse> {
    return this.http.get<UserRoleResponse>(`${this.API_URL}/role/${companyId}/${userId}`).pipe(
      catchError((error) => {
        console.error('Erreur lors de la récupération du rôle utilisateur:', error);
        return of({ role: null });
      })
    );
  }

  /**
   * Récupère tous les utilisateurs d'une company spécifique
   * @param companyId - L'ID de la company
   * @returns Observable<CompanyUser[]>
   */
  getCompanyUsers(companyId: number): Observable<CompanyUser[]> {
    return this.http.get<CompanyUser[]>(`${this.API_URL}/company/${companyId}/users`).pipe(
      catchError((error) => {
        console.error('Erreur lors de la récupération des utilisateurs:', error);
        return of([]);
      })
    );
  }

  /**
   * Bloque l'accès d'un utilisateur à une company
   * @param companyId - L'ID de la company
   * @param userId - L'ID de l'utilisateur
   * @returns Observable<{ success: boolean }>
   */
  blockUserAccess(companyId: number, userId: number): Observable<{ success: boolean }> {
    return this.http.patch<{ success: boolean }>(`${this.API_URL}/company/${companyId}/user/${userId}/block`, {});
  }

  /**
   * Débloque l'accès d'un utilisateur à une company
   * @param companyId - L'ID de la company
   * @param userId - L'ID de l'utilisateur
   * @returns Observable<{ success: boolean }>
   */
  unblockUserAccess(companyId: number, userId: number): Observable<{ success: boolean }> {
    return this.http.patch<{ success: boolean }>(`${this.API_URL}/company/${companyId}/user/${userId}/unblock`, {});
  }

  /**
   * Crée un nouvel utilisateur et l'associe à une company
   * @param companyId - L'ID de la company
   * @param userData - Les données du nouvel utilisateur
   * @returns Observable<CompanyUser>
   */
  createCompanyUser(companyId: number, userData: CreateCompanyUserDto): Observable<CompanyUser> {
    return this.http.post<CompanyUser>(`${this.API_URL}/company/${companyId}/user`, userData);
  }

  /**
   * Renvoie l'email d'activation à un utilisateur en attente
   * @param companyId - L'ID de la company
   * @param userId - L'ID de l'utilisateur
   * @returns Observable<{ message: string }>
   */
  resendActivationEmail(companyId: number, userId: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.API_URL}/company/${companyId}/user/${userId}/resend-activation`, {});
  }
}

