import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Client } from '../models/client.model';
import { Product } from '../models/product.model';
import { Invoice } from '../models/invoice.model';
import { Company } from '../models/company.model';

@Injectable({
  providedIn: 'root'
})
export class MockDataService {
  
  private mockClients: Client[] = [
    {
      id: '1',
      company_id: 1,
      name: 'TechCorp Solutions',
      company_registration_number: '12345678901234',
      tva_number: 'FR12345678901',
      street_number: '123',
      street: 'Avenue des Champs-Élysées',
      postal_code: '75008',
      city: 'Paris',
      country: 'FR',
      email: 'contact@techcorp.fr',
      phone_number: '+33 1 23 45 67 89',
      archived: false,
      created_at: new Date('2024-01-15'),
      updated_at: new Date('2024-01-15')
    },
    {
      id: '2',
      company_id: 1,
      name: 'Digital Innovate',
      company_registration_number: '98765432109876',
      tva_number: 'FR98765432109',
      street_number: '456',
      street: 'Rue de la République',
      postal_code: '69002',
      city: 'Lyon',
      country: 'FR',
      email: 'info@digitalinnovate.fr',
      phone_number: '+33 4 78 90 12 34',
      archived: false,
      created_at: new Date('2024-02-20'),
      updated_at: new Date('2024-02-20')
    }
  ];

  private mockProducts: Product[] = [
    {
      id: '1',
      name: 'Développement Web',
      description: 'Service de développement web front-end et back-end',
      unitPrice: 600,
      vatRate: 20,
      unitType: 'Day',
      createdAt: new Date('2024-01-10')
    },
    {
      id: '2',
      name: 'Consultation IT',
      description: 'Conseil et expertise technique',
      unitPrice: 120,
      vatRate: 20,
      unitType: 'Hour',
      createdAt: new Date('2024-01-10')
    },
    {
      id: '3',
      name: 'Formation Angular',
      description: 'Formation complète sur Angular',
      unitPrice: 1500,
      vatRate: 20,
      unitType: 'Day',
      createdAt: new Date('2024-01-10')
    }
  ];

  private mockInvoices: Invoice[] = [
    {
      id: '1',
      invoiceNumber: 'INV-2024-001',
      clientId: '1',
      issueDate: new Date('2024-11-01'),
      dueDate: new Date('2024-12-01'),
      items: [
        {
          id: '1',
          productId: '1',
          description: 'Développement Web',
          quantity: 5,
          unitPrice: 600,
          vatRate: 20,
          totalHT: 3000
        }
      ],
      totalHT: 3000,
      totalVAT: 600,
      totalTTC: 3600,
      status: 'Finalized',
      createdAt: new Date('2024-11-01')
    },
    {
      id: '2',
      invoiceNumber: 'INV-2024-002',
      clientId: '2',
      issueDate: new Date('2024-11-15'),
      dueDate: new Date('2024-12-15'),
      items: [
        {
          id: '1',
          productId: '2',
          description: 'Consultation IT',
          quantity: 20,
          unitPrice: 120,
          vatRate: 20,
          totalHT: 2400
        }
      ],
      totalHT: 2400,
      totalVAT: 480,
      totalTTC: 2880,
      status: 'Paid',
      createdAt: new Date('2024-11-15')
    }
  ];

  private mockCompany: Company = {
    name: 'Ma Société SARL',
    siret: '123456789',
    legal_form: 'SAS',
    capital: 100000,
    rcs_city: 'Paris',
    rcs: '123456789',
    tva_intracom: 'FR12123456789',
    street_number: '10',
    rm: '123456789',
    street: 'Rue de la Paix',
    postal_code: '75001',
    city: 'Paris',
    country: 'FR',
    email: 'contact@ma-societe.fr',
    phone_number: '+33 1 23 45 67 89',
    logo_url: 'https://example.com/logo.png',
    activity_category: 'IT',
    status: 'active',
    created_at: new Date(),
    updated_at: new Date()
  };

  // BehaviorSubjects
  private clientsSubject = new BehaviorSubject<Client[]>(this.mockClients);
  private productsSubject = new BehaviorSubject<Product[]>(this.mockProducts);
  private invoicesSubject = new BehaviorSubject<Invoice[]>(this.mockInvoices);
  private companySubject = new BehaviorSubject<Company>(this.mockCompany);

  // Observables
  clients$ = this.clientsSubject.asObservable();
  products$ = this.productsSubject.asObservable();
  invoices$ = this.invoicesSubject.asObservable();
  company$ = this.companySubject.asObservable();

  // Helper methods
  getClients(): Client[] {
    return this.clientsSubject.value;
  }

  getProducts(): Product[] {
    return this.productsSubject.value;
  }

  getInvoices(): Invoice[] {
    return this.invoicesSubject.value;
  }

  getCompany(): Company {
    return this.companySubject.value;
  }

  updateClients(clients: Client[]): void {
    this.clientsSubject.next(clients);
  }

  updateProducts(products: Product[]): void {
    this.productsSubject.next(products);
  }

  updateInvoices(invoices: Invoice[]): void {
    this.invoicesSubject.next(invoices);
  }

  updateCompany(company: Company): void {
    this.companySubject.next(company);
  }
}