import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { ClientService } from '../../services/client.service';
import { CompanyService } from '../../services/company.service';
import { Client } from '../../models/client.model';

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, ButtonModule, RippleModule],
  templateUrl: './clients.component.html',
  styleUrl: './clients.component.css',
})
export class ClientsComponent implements OnInit {
  private clientService = inject(ClientService);
  private companyService = inject(CompanyService);
  private router = inject(Router);

  allClients = signal<Client[]>([]);
  showArchived = signal<boolean>(false);
  loading = signal<boolean>(true);

  clients = computed(() => {
    if (this.showArchived()) {
      return this.allClients();
    }
    return this.allClients().filter((client) => !client.archived);
  });

  archivedCount = computed(() => {
    return this.allClients().filter((client) => client.archived).length;
  });

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients(): void {
    this.loading.set(true);
    const company = this.companyService.getCurrentCompanyFromStorage();

    if (!company || !company.id) {
      console.error('Aucune entreprise trouvée');
      this.loading.set(false);
      return;
    }

    this.clientService.getClients(company.id).subscribe({
      next: (clients) => {
        this.allClients.set(clients);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des clients:', error);
        this.loading.set(false);
        this.allClients.set([]);
      },
    });
  }

  navigateToClient(clientId: string): void {
    this.router.navigate(['/clients', clientId]);
  }

  createClient(): void {
    this.router.navigate(['/clients/new']);
  }

  toggleArchived(): void {
    this.showArchived.set(!this.showArchived());
  }
}
