import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { OnboardingGuard } from './guards/onboarding.guard';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./pages/auth/forgot-password.component').then((m) => m.ForgotPasswordComponent),
  },
  {
    path: 'activate',
    loadComponent: () => import('./pages/auth/activate.component').then((m) => m.ActivateComponent),
  },
  {
    path: 'workspace',
    loadComponent: () =>
      import('./pages/workspace/workspace-selector.component').then(
        (m) => m.WorkspaceSelectorComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: 'onboarding/blocked',
    loadComponent: () =>
      import('./pages/workspace/onboarding-blocked.component').then(
        (m) => m.OnboardingBlockedComponent
      ),
  },
  {
    path: 'onboarding',
    loadComponent: () =>
      import('./pages/auth/onboarding.component').then((m) => m.OnboardingComponent),
    canActivate: [OnboardingGuard],
  },
  {
    path: 'onboarding/success',
    loadComponent: () =>
      import('./pages/auth/onboarding-success.component').then((m) => m.OnboardingSuccessComponent),
  },

  {
    path: '',
    component: LayoutComponent,
    canActivate: [OnboardingGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'invoices',
        loadComponent: () =>
          import('./pages/invoices/invoices.component').then((m) => m.InvoicesComponent),
      },
      {
        path: 'invoices/new',
        loadComponent: () =>
          import('./pages/invoices/invoice-form.component').then((m) => m.InvoiceFormComponent),
      },
      {
        path: 'invoices/:id',
        loadComponent: () =>
          import('./pages/invoices/invoice-form.component').then((m) => m.InvoiceFormComponent),
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./pages/products/products.component').then((m) => m.ProductsComponent),
      },
      {
        path: 'company/:id',
        loadComponent: () =>
          import('./pages/company/company.component').then((m) => m.CompanyComponent),
      },
      {
        path: 'company/:id/edit',
        loadComponent: () =>
          import('./pages/company/company-edit.component').then((m) => m.CompanyEditComponent),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./pages/profile/profile.component').then((m) => m.ProfileComponent),
      },
      {
        path: 'profile/edit',
        loadComponent: () =>
          import('./pages/profile/profile-edit.component').then((m) => m.ProfileEditComponent),
      },
      {
        path: 'clients',
        loadComponent: () =>
          import('./pages/clients/clients.component').then((m) => m.ClientsComponent),
      },
      {
        path: 'clients/new',
        loadComponent: () =>
          import('./pages/clients/client-form.component').then((m) => m.ClientFormComponent),
      },
      {
        path: 'clients/:id',
        loadComponent: () =>
          import('./pages/clients/client-detail.component').then((m) => m.ClientDetailComponent),
      },
      {
        path: 'clients/:id/edit',
        loadComponent: () =>
          import('./pages/clients/client-form.component').then((m) => m.ClientFormComponent),
      },
    ],
  },

  {
    path: '**',
    loadComponent: () => import('./pages/not-found.component').then((m) => m.NotFoundComponent),
  },
];
