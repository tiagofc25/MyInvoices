import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, catchError, timeout } from 'rxjs';
import { environment } from '../config/environment.config';
import { CompanyService } from './company.service';

export interface Article {
  id: number;
  company_id: number;
  name: string;
  description: string | null;
  default_unit_price_ht: number | null;
  default_tva_rate: number | null;
  unit: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateArticleDto {
  company_id: number;
  name: string;
  description?: string;
  default_unit_price_ht?: number;
  default_tva_rate?: number;
  unit?: string;
}

export interface UpdateArticleDto {
  name?: string;
  description?: string;
  default_unit_price_ht?: number;
  default_tva_rate?: number;
  unit?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ArticleService {
  private http = inject(HttpClient);
  private companyService = inject(CompanyService);
  private readonly API_URL = `${environment.apiUrl}/article`;

  /**
   * Récupère tous les articles d'une compagnie
   * @param companyId - L'ID de la compagnie
   * @returns Observable<Article[]> - Liste des articles
   */
  getArticlesByCompanyId(companyId: number): Observable<Article[]> {
    return this.http.get<Article[]>(`${this.API_URL}/company/${companyId}`).pipe(
      timeout(10000), // Timeout de 10 secondes
      catchError((error) => {
        console.error('Erreur lors de la récupération des articles:', error);
        return of([]);
      })
    );
  }

  /**
   * Récupère les articles de la compagnie courante
   * @returns Observable<Article[]> - Liste des articles
   */
  getCurrentCompanyArticles(): Observable<Article[]> {
    const company = this.companyService.getCurrentCompanyFromStorage();
    if (!company || !company.id) {
      console.error('Aucune compagnie sélectionnée');
      return of([]);
    }
    return this.getArticlesByCompanyId(company.id);
  }

  /**
   * Récupère un article par son ID
   * @param id - L'ID de l'article
   * @returns Observable<Article> - L'article
   */
  getArticleById(id: number): Observable<Article> {
    return this.http.get<Article>(`${this.API_URL}/${id}`).pipe(
      catchError((error) => {
        console.error('Erreur lors de la récupération de l\'article:', error);
        throw error;
      })
    );
  }

  /**
   * Crée un nouvel article
   * @param articleData - Les données de l'article à créer
   * @returns Observable<Article> - L'article créé
   */
  createArticle(articleData: CreateArticleDto): Observable<Article> {
    return this.http.post<Article>(this.API_URL, articleData).pipe(
      catchError((error) => {
        console.error('Erreur lors de la création de l\'article:', error);
        throw error;
      })
    );
  }

  /**
   * Crée un article pour la compagnie courante
   * @param articleData - Les données de l'article (sans company_id)
   * @returns Observable<Article> - L'article créé
   */
  createArticleForCurrentCompany(articleData: Omit<CreateArticleDto, 'company_id'>): Observable<Article> {
    const company = this.companyService.getCurrentCompanyFromStorage();
    if (!company || !company.id) {
      throw new Error('Aucune compagnie sélectionnée');
    }
    return this.createArticle({
      ...articleData,
      company_id: company.id
    });
  }

  /**
   * Met à jour un article
   * @param id - L'ID de l'article à mettre à jour
   * @param articleData - Les données de l'article à mettre à jour
   * @returns Observable<Article> - L'article mis à jour
   */
  updateArticle(id: number, articleData: UpdateArticleDto): Observable<Article> {
    return this.http.patch<Article>(`${this.API_URL}/${id}`, articleData).pipe(
      catchError((error) => {
        console.error('Erreur lors de la mise à jour de l\'article:', error);
        throw error;
      })
    );
  }

  /**
   * Supprime un article (soft delete)
   * @param id - L'ID de l'article à supprimer
   * @returns Observable<void>
   */
  deleteArticle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`).pipe(
      catchError((error) => {
        console.error('Erreur lors de la suppression de l\'article:', error);
        throw error;
      })
    );
  }
}
