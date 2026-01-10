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
}

