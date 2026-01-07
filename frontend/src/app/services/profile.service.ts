import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of } from 'rxjs';
import { Profile, UpdateProfileDto } from '../models/profile.model';
import { environment } from '../config/environment.config';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private http = inject(HttpClient);
  private authService = inject(AuthService)
  private readonly API_URL = `${environment.apiUrl}/profil`;

  /**
   * Récupère le profil de l'utilisateur actuel
   * @returns Observable<Profile | null>
   */
  getCurrentProfile(): Observable<Profile | null> {
    const currentUser = this.authService.getCurrentUser();
    
    if (!currentUser) {
      return of(null);
    }
    
    return this.http.get<Profile>(`${this.API_URL}/user/${currentUser.id}`).pipe(
      catchError((error) => {
        console.error('Erreur lors de la récupération du profil:', error);
        return of(null);
      })
    );
  }

  /**
   * Récupère un profil par son ID
   * @param id - L'ID du profil
   * @returns Observable<Profile | null>
   */
  getProfileById(id: number): Observable<Profile | null> {
    return this.http.get<Profile>(`${this.API_URL}/${id}`).pipe(
      catchError((error) => {
        console.error('Erreur lors de la récupération du profil:', error);
        return of(null);
      })
    );
  }

  /**
   * Met à jour un profil
   * @param id - L'ID du profil à mettre à jour
   * @param updateData - Les données à mettre à jour
   * @returns Observable<Profile | null>
   */
  updateProfile(id: number, updateData: UpdateProfileDto): Observable<Profile | null> {
    return this.http.patch<Profile>(`${this.API_URL}/user/${id}`, updateData).pipe(
      catchError((error) => {
        console.error('Erreur lors de la mise à jour du profil:', error);
        return of(null);
      })
    );
  }

  /**
   * Met à jour le profil de l'utilisateur actuel
   * @param updateData - Les données à mettre à jour
   * @returns Observable<Profile | null>
   */
  updateCurrentProfile(updateData: UpdateProfileDto): Observable<Profile | null> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      return of(null);
    }
    
    return this.updateProfile(currentUser.id, updateData);
  }
}

