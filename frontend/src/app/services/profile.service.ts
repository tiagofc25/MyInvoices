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
   * @param profilePictureFile - Fichier de photo de profil (optionnel)
   * @returns Observable<Profile | null>
   */
  updateProfile(id: number, updateData: UpdateProfileDto, profilePictureFile?: File): Observable<Profile | null> {
    const formData = new FormData();
    
    // Ajouter tous les champs du DTO au FormData
    Object.keys(updateData).forEach(key => {
      const value = updateData[key as keyof UpdateProfileDto];
      if (value !== undefined && value !== null && value !== '') {
        formData.append(key, value as string);
      }
    });
    
    // Ajouter le fichier de photo de profil si fourni
    if (profilePictureFile) {
      formData.append('profile_picture', profilePictureFile);
    }
    
    return this.http.patch<Profile>(`${this.API_URL}/user/${id}`, formData).pipe(
      catchError((error) => {
        console.error('Erreur lors de la mise à jour du profil:', error);
        return of(null);
      })
    );
  }

  /**
   * Met à jour le profil de l'utilisateur actuel
   * @param updateData - Les données à mettre à jour
   * @param profilePictureFile - Fichier de photo de profil (optionnel)
   * @returns Observable<Profile | null>
   */
  updateCurrentProfile(updateData: UpdateProfileDto, profilePictureFile?: File): Observable<Profile | null> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) {
      return of(null);
    }
    
    return this.updateProfile(currentUser.id, updateData, profilePictureFile);
  }
}

