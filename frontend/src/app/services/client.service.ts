import { inject, Injectable } from '@angular/core';
import { catchError, Observable, of } from 'rxjs';
import { Client } from '../models/client.model';
import { MockDataService } from './mock-data.services';
import { HttpClient } from '@angular/common/http';
import { environment } from '../config/environment.config';

@Injectable({
  providedIn: 'root',
})
export class ClientService {
  private readonly http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}`;

  constructor(private mockData: MockDataService) {} //faut replacer ça par les vrais data

  getClients(companyId: number): Observable<Client[]> {
    return this.http.get<Client[]>(`${this.API_URL}/company/${companyId}/clients`).pipe(
      catchError((error) => {
        console.error('Erreur lors de la recuperation des clients', error);
        return of([]);
      })
    );
  }

  getClientById(id: string): Client | undefined {
    return this.mockData.getClients().find((c) => c.id === id);
  }

  addClient(client: Omit<Client, 'id' | 'created_at'>): void {
    const clients = this.mockData.getClients();
    const newClient: Client = {
      ...client,
      id: Date.now().toString(),
      created_at: new Date(),
    };
    this.mockData.updateClients([...clients, newClient]);
  }

  updateClient(id: string, client: Partial<Client>): void {
    const clients = this.mockData.getClients();
    const index = clients.findIndex((c) => c.id === id);
    if (index !== -1) {
      clients[index] = { ...clients[index], ...client };
      this.mockData.updateClients([...clients]);
    }
  }

  deleteClient(id: string): void {
    const clients = this.mockData.getClients().filter((c) => c.id !== id);
    this.mockData.updateClients(clients);
  }
}
