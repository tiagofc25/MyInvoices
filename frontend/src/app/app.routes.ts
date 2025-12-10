import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';

export const routes: Routes = [
  // Public routes (no layout)
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/auth/register.component').then(m => m.RegisterComponent)
  },
  
  // Protected routes (with layout)
  {
    path: '',
    component: LayoutComponent,
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
    //   {
    //     path: 'dashboard',
    //     loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
    //   },
    //   {
    //     path: 'clients',
    //     loadComponent: () => import('./pages/clients/client-list/client-list.component').then(m => m.ClientListComponent)
    //   },
    //   {
    //     path: 'clients/new',
    //     loadComponent: () => import('./pages/clients/client-form/client-form.component').then(m => m.ClientFormComponent)
    //   },
    //   {
    //     path: 'clients/edit/:id',
    //     loadComponent: () => import('./pages/clients/client-form/client-form.component').then(m => m.ClientFormComponent)
    //   },
    //   {
    //     path: 'products',
    //     loadComponent: () => import('./pages/products/product-list/product-list.component').then(m => m.ProductListComponent)
    //   },
    //   {
    //     path: 'products/new',
    //     loadComponent: () => import('./pages/products/product-form/product-form.component').then(m => m.ProductFormComponent)
    //   },
    //   {
    //     path: 'products/edit/:id',
    //     loadComponent: () => import('./pages/products/product-form/product-form.component').then(m => m.ProductFormComponent)
    //   },
    //   {
    //     path: 'invoices',
    //     loadComponent: () => import('./pages/invoices/invoice-list/invoice-list.component').then(m => m.InvoiceListComponent)
    //   },
    //   {
    //     path: 'invoices/new',
    //     loadComponent: () => import('./pages/invoices/invoice-form/invoice-form.component').then(m => m.InvoiceFormComponent)
    //   },
    //   {
    //     path: 'invoices/edit/:id',
    //     loadComponent: () => import('./pages/invoices/invoice-form/invoice-form.component').then(m => m.InvoiceFormComponent)
    //   },
    //   {
    //     path: 'settings',
    //     loadComponent: () => import('./pages/settings/settings.component').then(m => m.SettingsComponent)
    //   }
    ]
  },
  
  // Wildcard route
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];