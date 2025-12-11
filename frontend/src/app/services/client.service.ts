import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Client } from '../models/client.model';
import { MockDataService } from './mock-data.services';

@Injectable({
  providedIn: 'root'
})
export class ClientService {
  constructor(private mockData: MockDataService) {} //faut replacer ça par les vrais data 

  getClients(): Observable<Client[]> {
    return this.mockData.clients$;
  }

  getClientById(id: string): Client | undefined {
    return this.mockData.getClients().find(c => c.id === id);
  }

  addClient(client: Omit<Client, 'id' | 'createdAt'>): void {
    const clients = this.mockData.getClients();
    const newClient: Client = {
      ...client,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    this.mockData.updateClients([...clients, newClient]);
  }

  updateClient(id: string, client: Partial<Client>): void {
    const clients = this.mockData.getClients();
    const index = clients.findIndex(c => c.id === id);
    if (index !== -1) {
      clients[index] = { ...clients[index], ...client };
      this.mockData.updateClients([...clients]);
    }
  }

  deleteClient(id: string): void {
    const clients = this.mockData.getClients().filter(c => c.id !== id);
    this.mockData.updateClients(clients);
  }
}
