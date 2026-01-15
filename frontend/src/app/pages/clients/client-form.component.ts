import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { RippleModule } from 'primeng/ripple';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ClientService } from '../../services/client.service';
import { CompanyService } from '../../services/company.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-client-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    InputNumberModule,
    TextareaModule,
    RippleModule,
    ToastModule,
  ],
  providers: [MessageService],
  templateUrl: './client-form.component.html',
  styleUrl: './client-form.component.css',
})
export class ClientFormComponent implements OnInit, OnDestroy {
  private clientService = inject(ClientService);
  private companyService = inject(CompanyService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);
  private destroy$ = new Subject<void>();

  clientForm!: FormGroup;
  isEditMode = signal<boolean>(false);
  loading = signal<boolean>(false);
  clientId: string | null = null;

  ngOnInit(): void {
    this.initForm();

    this.route.params.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const id = params['id'];
      if (id && id !== 'new') {
        this.isEditMode.set(true);
        this.clientId = id;
        this.loadClient(id);
      } else {
        this.isEditMode.set(false);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  initForm(): void {
    this.clientForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(255)]],
      company_registration_number: ['', [Validators.required, Validators.maxLength(255)]],
      tva_number: ['', [Validators.maxLength(255)]],
      street_number: ['', [Validators.maxLength(255)]],
      street: ['', [Validators.maxLength(255)]],
      postal_code: ['', [Validators.maxLength(255)]],
      city: ['', [Validators.maxLength(255)]],
      country: ['', [Validators.maxLength(255)]],
      email: ['', [Validators.email, Validators.maxLength(255)]],
      phone_number: ['', [Validators.maxLength(255)]],
      logo_url: ['', [Validators.maxLength(255)]],
      activity_category: ['', [Validators.maxLength(255)]],
      default_payment_terms: [null],
      default_payment_method_id: [null],
      notes: [''],
    });
  }

  loadClient(clientId: string): void {
    this.loading.set(true);
    const company = this.companyService.getCurrentCompanyFromStorage();

    if (!company || !company.id) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Aucune entreprise trouvée',
      });
      this.router.navigate(['/clients']);
      return;
    }

    this.clientService.getClientById(company.id, clientId).subscribe({
      next: (client) => {
        this.clientForm.patchValue({
          name: client.name,
          company_registration_number: client.company_registration_number,
          tva_number: client.tva_number || '',
          street_number: client.street_number || '',
          street: client.street || '',
          postal_code: client.postal_code || '',
          city: client.city || '',
          country: client.country || '',
          email: client.email || '',
          phone_number: client.phone_number || '',
          logo_url: client.logo_url || '',
          activity_category: client.activity_category || '',
          default_payment_terms: client.default_payment_terms || null,
          default_payment_method_id: client.default_payment_method_id || null,
          notes: client.notes || '',
        });
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Erreur lors du chargement du client:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: 'Impossible de charger les informations du client',
        });
        this.router.navigate(['/clients']);
      },
    });
  }

  onSubmit(): void {
    if (this.clientForm.invalid) {
      this.clientForm.markAllAsTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Formulaire invalide',
        detail: 'Veuillez remplir tous les champs obligatoires',
      });
      return;
    }

    this.loading.set(true);
    const company = this.companyService.getCurrentCompanyFromStorage();

    if (!company || !company.id) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erreur',
        detail: 'Aucune entreprise trouvée',
      });
      this.loading.set(false);
      return;
    }

    const formValue = this.clientForm.value;

    // Convertir les valeurs vides en null
    Object.keys(formValue).forEach((key) => {
      if (formValue[key] === '') {
        formValue[key] = null;
      }
    });

    const operation =
      this.isEditMode() && this.clientId
        ? this.clientService.updateClient(company.id, this.clientId, formValue)
        : this.clientService.createClient(company.id, formValue);

    operation.subscribe({
      next: (client) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: this.isEditMode() ? 'Client mis à jour avec succès' : 'Client créé avec succès',
        });
        this.router.navigate(['/clients', client.id]);
      },
      error: (error) => {
        console.error('Erreur lors de la sauvegarde:', error);
        const errorMessage =
          error.error?.message ||
          (this.isEditMode()
            ? 'Impossible de mettre à jour le client'
            : 'Impossible de créer le client');
        this.messageService.add({
          severity: 'error',
          summary: 'Erreur',
          detail: errorMessage,
        });
        this.loading.set(false);
      },
    });
  }

  goBack(): void {
    if (this.clientId) {
      this.router.navigate(['/clients', this.clientId]);
    } else {
      this.router.navigate(['/clients']);
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.clientForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
