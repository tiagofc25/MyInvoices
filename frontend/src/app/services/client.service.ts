import { inject, Injectable } from '@angular/core';
import { catchError, Observable } from 'rxjs';
import { Client } from '../models/client.model';
import { HttpClient } from '@angular/common/http';
import { environment } from '../config/environment.config';

@Injectable({
  providedIn: 'root',
})
export class ClientService {
  private readonly http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}`;

  getClients(companyId: number): Observable<Client[]> {
    return this.http.get<Client[]>(`${this.API_URL}/company/${companyId}/clients`).pipe(
      catchError((error) => {
        console.error('Erreur lors de la recuperation des clients', error);
        throw error;
      })
    );
  }

  getClientById(companyId: number, clientId: string): Observable<Client> {
    return this.http.get<Client>(`${this.API_URL}/company/${companyId}/clients/${clientId}`).pipe(
      catchError((error) => {
        console.error('Erreur lors de la recuperation du client', error);
        throw error;
      })
    );
  }

  createClient(
    companyId: number,
    client: Omit<Client, 'id' | 'company_id' | 'archived' | 'created_at' | 'updated_at'>
  ): Observable<Client> {
    return this.http.post<Client>(`${this.API_URL}/company/${companyId}/clients`, client).pipe(
      catchError((error) => {
        console.error('Erreur lors de la création du client', error);
        throw error;
      })
    );
  }

  updateClient(
    companyId: number,
    clientId: string,
    client: Partial<Omit<Client, 'id' | 'company_id' | 'created_at' | 'updated_at'>>
  ): Observable<Client> {
    return this.http
      .patch<Client>(`${this.API_URL}/company/${companyId}/clients/${clientId}`, client)
      .pipe(
        catchError((error) => {
          console.error('Erreur lors de la mise à jour du client', error);
          throw error;
        })
      );
  }

  archiveClient(companyId: number, clientId: string): Observable<Client> {
    return this.http
      .patch<Client>(`${this.API_URL}/company/${companyId}/clients/${clientId}/archive`, {})
      .pipe(
        catchError((error) => {
          console.error("Erreur lors de l'archivage du client", error);
          throw error;
        })
      );
  }

  unarchiveClient(companyId: number, clientId: string): Observable<Client> {
    return this.http
      .patch<Client>(`${this.API_URL}/company/${companyId}/clients/${clientId}/unarchive`, {})
      .pipe(
        catchError((error) => {
          console.error('Erreur lors du désarchivage du client', error);
          throw error;
        })
      );
  }

  deleteClient(companyId: number, clientId: string): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/company/${companyId}/clients/${clientId}`).pipe(
      catchError((error) => {
        console.error('Erreur lors de la suppression du client', error);
        throw error;
      })
    );
  }
}
