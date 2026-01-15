import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, catchError, map, BehaviorSubject } from 'rxjs';
import { Company } from '../models/company.model';
import { MockDataService } from './mock-data.services';
import { environment } from '../config/environment.config';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class CompanyService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private readonly API_URL = `${environment.apiUrl}/company`;
  private readonly COMPANY_USER_URL = `${environment.apiUrl}/company-user`;
  
  // BehaviorSubject pour notifier les composants des changements de compagnie
  private currentCompanySubject = new BehaviorSubject<Company | null>(this.getCurrentCompanyFromStorage());
  public currentCompany$ = this.currentCompanySubject.asObservable();

  constructor(private mockData: MockDataService) {}

  getCompany(): Observable<Company> {
    return this.mockData.company$;
  }

  updateCompany(company: Company): void {
    this.mockData.updateCompany(company);
  }

  completeOnboarding(companyData: Partial<Company>): Observable<Company> {
    // TODO: Implémenter l'appel API réel
    // const url = `${environment.apiUrl}/companies/${companyData.id}`;
    // return this.http.put<Company>(url, { ...companyData, status: 'active' });
    
    // Pour l'instant, on simule avec un Observable
    const updatedCompany: Company = {
      id: 1,
      name: 'Ma Société',
      siret: companyData.siret || '',
      ...companyData,
      status: 'active'
    };
    
    // Sauvegarder dans localStorage pour la simulation
    localStorage.setItem('currentCompany', JSON.stringify(updatedCompany));
    
    return of(updatedCompany);
  }

  getCurrentCompanyStatus(): 'onboarding_pending' | 'active' | 'suspended' | 'inactive' | null {
    // TODO: Remplacer par un vrai appel API
    const companyJson = localStorage.getItem('currentCompany');
    if (companyJson) {
      const company = JSON.parse(companyJson);
      return company.status;
    }
    return null;
  }

  /**
   * Récupère l'entreprise actuelle depuis le localStorage
   * Utilisé pour éviter des appels API inutiles quand les données sont déjà disponibles
   * @returns Company | null - L'entreprise stockée en localStorage ou null
   */
  getCurrentCompanyFromStorage(): Company | null {
    const companyJson = localStorage.getItem('currentCompany');
    if (companyJson) {
      try {
        return JSON.parse(companyJson);
      } catch (error) {
        console.error('Erreur lors du parsing du localStorage:', error);
        return null;
      }
    }
    return null;
  }

  /**
   * Récupère toutes les companies où l'utilisateur connecté est admin
   * @returns Observable<Company[]> - Liste des companies où l'utilisateur est admin
   */
  getAdminCompanies(): Observable<Company[]> {
    return this.http.get<Company[]>(`${this.COMPANY_USER_URL}/admin-companies`).pipe(
      catchError((error) => {
        console.error('Erreur lors de la récupération des companies admin:', error);
        return of([]);
      })
    );
  }

  /**
   * Récupère l'entreprise actuelle de l'utilisateur connecté
   * Utilise l'API pour récupérer les companies où l'utilisateur est admin
   * et retourne celle stockée en localStorage si elle existe dans la liste, sinon la première
   * @returns Observable<Company | null>
   */
  getCurrentCompany(): Observable<Company | null> {
    return this.getAdminCompanies().pipe(
      map((companies) => {
        if (companies && companies.length > 0) {
          // Essayer de récupérer la sélection locale
          const localCompanyJson = localStorage.getItem('currentCompany');
          if (localCompanyJson) {
            try {
              const localCompany = JSON.parse(localCompanyJson);
              const found = companies.find(c => c.id === localCompany.id);
              if (found) {
                return found;
              }
            } catch (e) { /* ignore */ }
          }
          // Sinon, prendre la première
          localStorage.setItem('currentCompany', JSON.stringify(companies[0]));
          return companies[0];
        }
        
        // Si aucune entreprise admin trouvée, utiliser celle du localStorage
        // (utile pour les viewers qui ont sélectionné une entreprise)
        const companyJson = localStorage.getItem('currentCompany');
        if (companyJson) {
          try {
            const company = JSON.parse(companyJson);
            return company;
          } catch (parseError) {
            console.error('Erreur lors du parsing du localStorage:', parseError);
            return null;
          }
        }
        
        return null;
      }),
      catchError((error) => {
        console.error('Erreur lors de la récupération de l\'entreprise courante:', error);
        // Fallback sur localStorage en cas d'erreur
        const companyJson = localStorage.getItem('currentCompany');
        if (companyJson) {
          try {
            const company = JSON.parse(companyJson);
            return of(company);
          } catch (parseError) {
            console.error('Erreur lors du parsing du localStorage:', parseError);
            return of(null);
          }
        }
        return of(null);
      })
    );
  }

  /**
   * Met à jour une entreprise existante
   * @param id - L'ID de l'entreprise à mettre à jour
   * @param companyData - Les données de l'entreprise à mettre à jour
   * @param logoFile - Fichier de logo (optionnel)
   * @returns Observable<Company> - L'entreprise mise à jour
   */
  updateCompanyById(id: number, companyData: Partial<Company>, logoFile?: File): Observable<Company> {
    const formData = new FormData();
    
    // Ajouter tous les champs du companyData au FormData
    Object.keys(companyData).forEach(key => {
      const value = companyData[key as keyof Company];
      if (value !== undefined && value !== null && value !== '') {
        // Ne pas inclure logo_url si on a un fichier à uploader
        if (key !== 'logo_url' || !logoFile) {
          formData.append(key, value as string);
        }
      }
    });
    
    // Ajouter le fichier de logo si fourni
    if (logoFile) {
      formData.append('logo', logoFile);
    }
    
    return this.http.patch<Company>(`${this.API_URL}/${id}`, formData).pipe(
      catchError((error) => {
        console.error('Erreur lors de la mise à jour de l\'entreprise:', error);
        throw error;
      })
    );
  }

  /**
   * Récupère toutes les companies où l'utilisateur connecté est associé (admin ou membre)
   * avec le rôle de l'utilisateur intégré dans chaque company
   * @returns Observable<Company[]> - Liste des companies avec le rôle intégré
   */
  getMyCompanies(): Observable<Company[]> {
    const currentUser = this.authService.getCurrentUser();
    console.log('CurrentUser in getMyCompanies:', currentUser);
    
    if (!currentUser) {
      console.error('Aucun utilisateur connecté');
      return of([]);
    }

    if (!currentUser.id) {
      console.error('L\'utilisateur n\'a pas d\'ID');
      return of([]);
    }

    const url = `${this.COMPANY_USER_URL}/${currentUser.id}/companies`;
    console.log('Calling API:', url);

    return this.http.get<Company[]>(url).pipe(
      catchError((error) => {
        console.error('Erreur lors de la récupération des companies:', error);
        return of([]);
      })
    );
  }

  /**
   * Sélectionne une entreprise comme entreprise courante
   * @param company - L'entreprise à sélectionner
   */
  setCurrentCompany(company: Company): void {
    localStorage.setItem('currentCompany', JSON.stringify(company));
    // Notifier les composants abonnés du changement de compagnie
    this.currentCompanySubject.next(company);
  }

  /**
   * Récupère une entreprise par son ID
   * @param id - L'ID de l'entreprise
   * @returns Observable<Company> - L'entreprise
   * @throws HttpErrorResponse - Si l'entreprise n'est pas trouvée ou en cas d'erreur
   */
  getCompanyById(id: number): Observable<Company> {
    return this.http.get<Company>(`${this.API_URL}/${id}`);
  }
}
