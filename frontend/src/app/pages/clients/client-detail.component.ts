import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ClientService } from '../../services/client.service';
import { CompanyService } from '../../services/company.service';
import { Client } from '../../models/client.model';
import { Subject, takeUntil } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MessageService, ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-client-detail',
  standalone: true,
  imports: [CommonModule, ButtonModule, RippleModule, ToastModule, ConfirmDialogModule],
  providers: [MessageService, ConfirmationService],
  templateUrl: './client-detail.component.html',
  styleUrl: './client-detail.component.css',
})
export class ClientDetailComponent implements OnInit, OnDestroy {
  private clientService = inject(ClientService);
  private companyService = inject(CompanyService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private destroy$ = new Subject<void>();

  client = signal<Client | null>(null);
  loading = signal<boolean>(true);
  error = signal<string | null>(null);
  processing = signal<boolean>(false);

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const clientId = params['id'];
      if (clientId) {
        this.loadClient(clientId);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadClient(clientId: string): void {
    this.loading.set(true);
    this.error.set(null);

    const company = this.companyService.getCurrentCompanyFromStorage();

    if (!company || !company.id) {
      this.error.set('Aucune entreprise trouvée');
      this.loading.set(false);
      return;
    }

    this.clientService.getClientById(company.id, clientId).subscribe({
      next: (client) => {
        this.client.set(client);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Erreur lors du chargement du client:', error);
        this.error.set('Impossible de charger les informations du client');
        this.loading.set(false);
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/clients']);
  }

  editClient(): void {
    const client = this.client();
    if (client) {
      this.router.navigate(['/clients', client.id, 'edit']);
    }
  }

  formatAddress(): string {
    const client = this.client();
    if (!client) return '';
    const parts = [client.street, client.postal_code, client.city].filter((part) => part);
    return parts.join(', ');
  }

  getStreetAddress(): string {
    const client = this.client();
    if (!client) return '';
    const parts = [client.street_number, client.street].filter((part) => part);
    return parts.join(' ');
  }

  confirmArchive(): void {
    const client = this.client();
    if (!client) return;

    this.confirmationService.confirm({
      message: `Êtes-vous sûr de vouloir archiver le client "${client.name}" ?`,
      header: "Confirmation d'archivage",
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Archiver',
      rejectLabel: 'Annuler',
      acceptButtonStyleClass: 'p-button-warning',
      accept: () => {
        this.archiveClient();
      },
    });
  }

  archiveClient(): void {
    const client = this.client();
    if (!client) return;

    this.processing.set(true);
    const company = this.companyService.getCurrentCompanyFromStorage();

    if (!company || !company.id) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Aucune entreprise trouvée',
      });
      this.processing.set(false);
      return;
    }

    this.clientService.archiveClient(company.id, client.id).subscribe({
      next: (archivedClient) => {
        this.client.set(archivedClient);
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: 'Client archivé avec succès',
        });
        this.processing.set(false);
      },
      error: (error) => {
        console.error("Erreur lors de l'archivage:", error);
        const errorMessage = error.error?.message || "Impossible d'archiver le client";
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: errorMessage,
        });
        this.processing.set(false);
      },
    });
  }

  confirmDelete(): void {
    const client = this.client();
    if (!client) return;

    this.confirmationService.confirm({
      message: `Êtes-vous sûr de vouloir supprimer définitivement le client "${client.name}" ? Cette action est irréversible.`,
      header: 'Confirmation de suppression',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Supprimer',
      rejectLabel: 'Annuler',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.deleteClient();
      },
    });
  }

  deleteClient(): void {
    const client = this.client();
    if (!client) return;

    this.processing.set(true);
    const company = this.companyService.getCurrentCompanyFromStorage();

    if (!company || !company.id) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Aucune entreprise trouvée',
      });
      this.processing.set(false);
      return;
    }

    this.clientService.deleteClient(company.id, client.id).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: 'Client supprimé avec succès',
        });
        this.router.navigate(['/clients']);
      },
      error: (error) => {
        console.error('Erreur lors de la suppression:', error);
        const errorMessage =
          error.error?.message ||
          'Impossible de supprimer le client. Le client peut avoir des factures associées.';
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: errorMessage,
        });
        this.processing.set(false);
      },
    });
  }

  confirmUnarchive(): void {
    const client = this.client();
    if (!client) return;

    this.confirmationService.confirm({
      message: `Êtes-vous sûr de vouloir désarchiver le client "${client.name}" ?`,
      header: 'Confirmation de désarchivage',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Désarchiver',
      rejectLabel: 'Annuler',
      acceptButtonStyleClass: 'p-button-success',
      accept: () => {
        this.unarchiveClient();
      },
    });
  }

  unarchiveClient(): void {
    const client = this.client();
    if (!client) return;

    this.processing.set(true);
    const company = this.companyService.getCurrentCompanyFromStorage();

    if (!company || !company.id) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Aucune entreprise trouvée',
      });
      this.processing.set(false);
      return;
    }

    this.clientService.unarchiveClient(company.id, client.id).subscribe({
      next: (unarchivedClient) => {
        this.client.set(unarchivedClient);
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: 'Client désarchivé avec succès',
        });
        this.processing.set(false);
      },
      error: (error) => {
        console.error('Erreur lors du désarchivage:', error);
        const errorMessage = error.error?.message || 'Impossible de désarchiver le client';
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: errorMessage,
        });
        this.processing.set(false);
      },
    });
  }
}
