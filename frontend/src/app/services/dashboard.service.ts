import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, map } from 'rxjs';
import { DashboardStats } from '../models/dashboard.model';
import { environment } from '../config/environment.config';

interface InvoiceStatsResponse {
  paidInvoicesCount: number;
  paidInvoices: any[];
  pendingInvoicesCount: number;
  pendingInvoices: any[];
  draftInvoicesCount: number;
  draftInvoices: any[];
  monthlyRevenue: number;
  previousMonthRevenue: number;
}

interface ClientStatsResponse {
  clientsCount: number;
  clients: any[];
}

interface CollaboratorStatsResponse {
  collaboratorsCount: number;
  collaborators: any[];
}

interface ProductStatsResponse {
  productsCount: number;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/dashboard`;

  /**
   * Récupère toutes les statistiques du dashboard en combinant 4 appels API
   * @param companyId - ID de l'entreprise
   * @returns Observable<DashboardStats>
   */
  getDashboardStats(companyId: number): Observable<DashboardStats> {
    return forkJoin({
      invoices: this.getInvoiceStats(companyId),
      clients: this.getClientStats(companyId),
      collaborators: this.getCollaboratorStats(companyId),
      products: this.getProductStats(companyId)
    }).pipe(
      map(({ invoices, clients, collaborators, products }) => ({
        // Données des factures
        paidInvoicesCount: invoices.paidInvoicesCount,
        paidInvoices: invoices.paidInvoices,
        
        pendingInvoicesCount: invoices.pendingInvoicesCount,
        pendingInvoices: invoices.pendingInvoices,
        
        draftInvoicesCount: invoices.draftInvoicesCount,
        draftInvoices: invoices.draftInvoices,
        
        monthlyRevenue: invoices.monthlyRevenue,
        previousMonthRevenue: invoices.previousMonthRevenue,
        
        // Données des clients
        clientsCount: clients.clientsCount,
        clients: clients.clients,
        
        // Données des collaborateurs
        collaboratorsCount: collaborators.collaboratorsCount,
        collaborators: collaborators.collaborators,
        
        // Données des produits
        productsCount: products.productsCount
      }))
    );
  }

  /**
   * Récupère les statistiques des factures
   * @param companyId - ID de l'entreprise
   * @returns Observable<InvoiceStatsResponse>
   */
  getInvoiceStats(companyId: number): Observable<InvoiceStatsResponse> {
    return this.http.get<InvoiceStatsResponse>(`${this.API_URL}/invoices`, {
      params: { companyId: companyId.toString() }
    });
  }

  /**
   * Récupère les statistiques des clients
   * @param companyId - ID de l'entreprise
   * @returns Observable<ClientStatsResponse>
   */
  getClientStats(companyId: number): Observable<ClientStatsResponse> {
    return this.http.get<ClientStatsResponse>(`${this.API_URL}/clients`, {
      params: { companyId: companyId.toString() }
    });
  }

  /**
   * Récupère les statistiques des collaborateurs
   * @param companyId - ID de l'entreprise
   * @returns Observable<CollaboratorStatsResponse>
   */
  getCollaboratorStats(companyId: number): Observable<CollaboratorStatsResponse> {
    return this.http.get<CollaboratorStatsResponse>(`${this.API_URL}/collaborators`, {
      params: { companyId: companyId.toString() }
    });
  }

  /**
   * Récupère les statistiques des produits
   * @param companyId - ID de l'entreprise
   * @returns Observable<ProductStatsResponse>
   */
  getProductStats(companyId: number): Observable<ProductStatsResponse> {
    return this.http.get<ProductStatsResponse>(`${this.API_URL}/products`, {
      params: { companyId: companyId.toString() }
    });
  }
}

