import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';
import { environment } from '../config/environment.config';

export interface UserWithProfile {
  id: number;
  email: string;
  is_active: boolean;
  userrole_id: number | null;
  profile: {
    first_name: string | null;
    last_name: string | null;
    phone: string | null;
    company_role: string | null;
    hire_date: Date | null;
    profile_picture: string | null;
    professional_email: string | null;
  } | null;
  created_at: Date;
  updated_at: Date;
}

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/users`;

  /**
   * Récupère un utilisateur par son ID avec son profil
   * @param userId - L'ID de l'utilisateur
   * @returns Observable<UserWithProfile | null>
   */
  getUserById(userId: number): Observable<UserWithProfile | null> {
    return this.http.get<UserWithProfile>(`${this.API_URL}/${userId}`).pipe(
      catchError((error) => {
        console.error('Erreur lors de la récupération de l\'utilisateur:', error);
        return of(null);
      })
    );
  }
}

