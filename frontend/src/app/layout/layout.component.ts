import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { TooltipModule } from 'primeng/tooltip';
import { MenuModule } from 'primeng/menu';
import { CompanyService } from '../services/company.service';
import { NavigationService } from '../services/navigation.service';
import { AuthService } from '../services/auth.service';
import { Company } from '../models/company.model';

interface NavMenuItem {
  label: string;
  route: string;
  icon: string;
}

interface MenuSection {
  title: string;
  items: NavMenuItem[];
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, ButtonModule, RippleModule, TooltipModule, MenuModule],
  template: `
    <div class="layout-wrapper">
      <!-- Mobile Header -->
      <header class="mobile-header">
        <button
          pButton
          pRipple
          icon="pi pi-bars"
          class="p-button-text p-button-rounded"
          (click)="toggleSidebar()"
        ></button>
        <span class="brand-name">MyInvoice</span>
      </header>

      <!-- Overlay for mobile -->
      <div *ngIf="isSidebarOpen" class="sidebar-overlay" (click)="closeSidebar()"></div>

      <!-- Sidebar -->
      <aside class="sidebar" [class.sidebar-open]="isSidebarOpen">
        <!-- Logo / Brand -->
        <div class="sidebar-header">
          <div class="brand">
            <i class="pi pi-file-edit brand-icon"></i>
            <span class="brand-text">MyInvoice</span>
          </div>
          <button
            pButton
            pRipple
            icon="pi pi-times"
            class="p-button-text p-button-rounded close-btn"
            (click)="closeSidebar()"
          ></button>
        </div>

        <!-- Workspace Selector -->
        <div class="workspace-selector" *ngIf="currentCompany">
          <button class="workspace-btn" (click)="toggleWorkspaceMenu($event)" pRipple>
            <div class="workspace-icon">
              <i class="pi pi-building"></i>
            </div>
            <div class="workspace-info">
              <span class="workspace-name">{{ currentCompany.name }}</span>
              <span class="workspace-label">Workspace</span>
            </div>
            <i class="pi pi-chevron-down workspace-chevron" [class.rotated]="workspaceMenuOpen"></i>
          </button>

          <!-- Workspace Dropdown -->
          <div class="workspace-dropdown" *ngIf="workspaceMenuOpen">
            <div class="workspace-dropdown-header">
              <span>Changer de workspace</span>
            </div>
            <div class="workspace-list">
              <button
                *ngFor="let company of companies"
                class="workspace-item"
                [class.active]="company.id === currentCompany?.id"
                (click)="selectWorkspace(company)"
                pRipple
              >
                <div class="workspace-item-icon">
                  <i class="pi pi-building"></i>
                </div>
                <span class="workspace-item-name">{{ company.name }}</span>
                <i class="pi pi-check" *ngIf="company.id === currentCompany?.id"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Navigation Menu -->
        <nav class="sidebar-nav">
          <div *ngFor="let section of menuSections" class="menu-section">
            <span class="section-title">{{ section.title }}</span>
            <ul class="menu-list">
              <li *ngFor="let item of section.items">
                <a
                  [routerLink]="item.route"
                  routerLinkActive="active"
                  [routerLinkActiveOptions]="{ exact: item.route === '/dashboard' }"
                  class="sidebar-menu-item"
                  (click)="onMenuItemClick(item.route)"
                  pRipple
                >
                  <i [class]="'menu-icon pi ' + item.icon"></i>
                  <span class="menu-label">{{ item.label }}</span>
                </a>
              </li>
            </ul>
          </div>
        </nav>

        <!-- Sidebar Footer -->
        <div class="sidebar-footer">
          <div class="user-section">
            <div class="user-avatar">
              <i class="pi pi-user"></i>
            </div>
            <div class="user-info">
              <span class="user-name">Utilisateur</span>
              <span class="user-role">Admin</span>
            </div>
          </div>
          <button
            pButton
            pRipple
            icon="pi pi-sign-out"
            class="p-button-text p-button-rounded logout-btn"
            pTooltip="Déconnexion"
            tooltipPosition="right"
            (click)="logout()"
          ></button>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="main-content">
        <div class="content-wrapper">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
      }

      .layout-wrapper {
        display: flex;
        min-height: 100vh;
        background-color: var(--gray-50);
      }

      /* Mobile Header */
      .mobile-header {
        display: none;
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        height: 56px;
        background-color: #ffffff;
        border-bottom: 1px solid var(--gray-200);
        padding: 0 16px;
        align-items: center;
        gap: 12px;
        z-index: 100;
      }

      .brand-name {
        font-size: 1.125rem;
        font-weight: 600;
        color: var(--primary-600);
      }

      /* Sidebar */
      .sidebar {
        position: fixed;
        left: 0;
        top: 0;
        bottom: 0;
        width: 260px;
        background-color: #ffffff;
        border-right: 1px solid var(--gray-200);
        display: flex;
        flex-direction: column;
        z-index: 200;
        transition: transform 0.3s ease;
      }

      .sidebar-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 20px 20px 16px;
        border-bottom: 1px solid var(--gray-100);
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .brand-icon {
        font-size: 1.75rem;
        color: var(--primary-500);
      }

      .brand-text {
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--gray-800);
      }

      .close-btn {
        display: none;
        color: var(--gray-600);
      }

      /* Workspace Selector */
      .workspace-selector {
        padding: 12px;
        border-bottom: 1px solid var(--gray-100);
        position: relative;
      }

      .workspace-btn {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 12px;
        background-color: var(--gray-50);
        border: 1px solid var(--gray-200);
        border-radius: 10px;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .workspace-btn:hover {
        background-color: var(--gray-100);
        border-color: var(--gray-300);
      }

      .workspace-icon {
        width: 36px;
        height: 36px;
        border-radius: 8px;
        background-color: var(--primary-100);
        color: var(--primary-600);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1rem;
      }

      .workspace-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        min-width: 0;
      }

      .workspace-name {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--gray-800);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
      }

      .workspace-label {
        font-size: 0.6875rem;
        color: var(--gray-500);
        text-transform: uppercase;
        letter-spacing: 0.3px;
      }

      .workspace-chevron {
        color: var(--gray-400);
        font-size: 0.75rem;
        transition: transform 0.2s ease;
      }

      .workspace-chevron.rotated {
        transform: rotate(180deg);
      }

      .workspace-dropdown {
        position: absolute;
        top: calc(100% + 4px);
        left: 12px;
        right: 12px;
        background-color: #ffffff;
        border: 1px solid var(--gray-200);
        border-radius: 10px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
        z-index: 300;
        overflow: hidden;
      }

      .workspace-dropdown-header {
        padding: 12px 16px;
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--gray-500);
        text-transform: uppercase;
        letter-spacing: 0.3px;
        border-bottom: 1px solid var(--gray-100);
      }

      .workspace-list {
        max-height: 200px;
        overflow-y: auto;
      }

      .workspace-item {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 16px;
        background: none;
        border: none;
        cursor: pointer;
        transition: background-color 0.2s ease;
      }

      .workspace-item:hover {
        background-color: var(--gray-50);
      }

      .workspace-item.active {
        background-color: var(--primary-50);
      }

      .workspace-item-icon {
        width: 32px;
        height: 32px;
        border-radius: 6px;
        background-color: var(--gray-100);
        color: var(--gray-600);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.875rem;
      }

      .workspace-item.active .workspace-item-icon {
        background-color: var(--primary-100);
        color: var(--primary-600);
      }

      .workspace-item-name {
        flex: 1;
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--gray-700);
        text-align: left;
      }

      .workspace-item.active .workspace-item-name {
        color: var(--primary-700);
      }

      .workspace-item .pi-check {
        color: var(--primary-600);
        font-size: 0.875rem;
      }

      /* Navigation */
      .sidebar-nav {
        flex: 1;
        padding: 16px 12px;
        overflow-y: auto;
      }

      .menu-section {
        margin-bottom: 24px;
      }

      .menu-section:last-child {
        margin-bottom: 0;
      }

      .section-title {
        display: block;
        font-size: 0.6875rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        color: var(--gray-400);
        padding: 0 16px;
        margin-bottom: 8px;
      }

      .menu-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .sidebar-menu-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 16px;
        border-radius: 10px;
        color: var(--gray-700);
        text-decoration: none;
        font-size: 0.9375rem;
        font-weight: 400;
        transition: all 0.2s ease;
        cursor: pointer;
      }

      .sidebar-menu-item:hover {
        background-color: var(--gray-100);
        color: var(--gray-900);
      }

      .sidebar-menu-item:hover .menu-icon {
        color: var(--primary-500);
      }

      .sidebar-menu-item.active {
        background-color: var(--primary-50);
        color: var(--primary-700);
        font-weight: 500;
      }

      .sidebar-menu-item.active .menu-icon {
        color: var(--primary-600);
      }

      .menu-icon {
        font-size: 1.125rem;
        color: var(--gray-500);
        transition: color 0.2s ease;
        width: 20px;
        text-align: center;
      }

      .menu-label {
        white-space: nowrap;
      }

      /* Sidebar Footer */
      .sidebar-footer {
        padding: 16px;
        border-top: 1px solid var(--gray-100);
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .user-section {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .user-avatar {
        width: 40px;
        height: 40px;
        border-radius: 10px;
        background-color: var(--primary-100);
        color: var(--primary-600);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1rem;
      }

      .user-info {
        display: flex;
        flex-direction: column;
      }

      .user-name {
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--gray-800);
      }

      .user-role {
        font-size: 0.75rem;
        color: var(--gray-500);
      }

      .logout-btn {
        color: var(--gray-500);
      }

      .logout-btn:hover {
        color: var(--gray-700);
        background-color: var(--gray-100);
      }

      /* Main Content */
      .main-content {
        flex: 1;
        margin-left: 260px;
        min-height: 100vh;
      }

      .content-wrapper {
        padding: 32px;
        max-width: 1400px;
      }

      /* Overlay */
      .sidebar-overlay {
        display: none;
        position: fixed;
        inset: 0;
        background-color: rgba(0, 0, 0, 0.4);
        z-index: 150;
      }

      /* Mobile Responsive */
      @media (max-width: 1024px) {
        .mobile-header {
          display: flex;
        }

        .sidebar {
          transform: translateX(-100%);
        }

        .sidebar.sidebar-open {
          transform: translateX(0);
        }

        .close-btn {
          display: flex;
        }

        .sidebar-overlay {
          display: block;
        }

        .main-content {
          margin-left: 0;
          padding-top: 56px;
        }

        .content-wrapper {
          padding: 24px 16px;
        }
      }
    `,
  ],
})
export class LayoutComponent implements OnInit {
  isSidebarOpen = false;
  workspaceMenuOpen = false;
  companies: Company[] = [];
  currentCompany: Company | null = null;

  private companyService = inject(CompanyService);
  private router = inject(Router);
  private navigationService = inject(NavigationService);
  private authService = inject(AuthService);

  menuSections: MenuSection[] = [
    {
      title: 'Fonctionnalités',
      items: [
        { label: 'Dashboard', route: '/dashboard', icon: 'pi-th-large' },
        { label: 'Factures', route: '/invoices', icon: 'pi-file' },
        { label: 'Produits', route: '/products', icon: 'pi-box' },
        { label: 'Clients', route: '/clients', icon: 'pi-users' },
      ],
    },
    {
      title: 'Configuration',
      items: [
        { label: 'Entreprise', route: '/company', icon: 'pi-building' },
        { label: 'Profil', route: '/profile', icon: 'pi-user' },
      ],
    },
  ];

  ngOnInit(): void {
    this.currentCompany = this.companyService.getCurrentCompanyFromStorage();
    this.updateMenuSections();
    this.loadCompanies();
  }

  updateMenuSections(): void {
    const companyId = this.currentCompany?.id;
    this.menuSections = [
      {
        title: 'Fonctionnalités',
        items: [
          { label: 'Dashboard', route: '/dashboard', icon: 'pi-th-large' },
          { label: 'Factures', route: '/invoices', icon: 'pi-file' },
          { label: 'Produits', route: '/products', icon: 'pi-box' },
          { label: 'Clients', route: '/clients', icon: 'pi-users' },
        ],
      },
      {
        title: 'Configuration',
        items: [
          {
            label: 'Entreprise',
            route: companyId ? `/company/${companyId}` : '/company',
            icon: 'pi-building',
          },
          { label: 'Profil', route: '/profile', icon: 'pi-user' },
        ],
      },
    ];
  }

  loadCompanies(): void {
    this.companyService.getMyCompanies().subscribe({
      next: (companies) => {
        this.companies = companies;
        // Si une company est déjà sélectionnée, vérifier qu'elle existe toujours dans la liste
        if (this.currentCompany) {
          const existingCompany = companies.find((c) => c.id === this.currentCompany?.id);
          if (existingCompany) {
            // La compagnie existe, la sélectionner pour notifier les composants
            this.currentCompany = existingCompany;
            this.companyService.setCurrentCompany(existingCompany);
          } else if (companies.length > 0) {
            // La compagnie n'existe plus, sélectionner la première
            this.currentCompany = companies[0];
            this.companyService.setCurrentCompany(companies[0]);
          }
        } else if (companies.length > 0) {
          this.currentCompany = companies[0];
          this.companyService.setCurrentCompany(companies[0]);
        }
        this.updateMenuSections(); // Mettre à jour le menu après chargement
      },
      error: (error) => {
        console.error('Erreur lors du chargement des workspaces:', error);
      },
    });
  }

  toggleWorkspaceMenu(event: Event): void {
    event.stopPropagation();
    this.workspaceMenuOpen = !this.workspaceMenuOpen;
    if (this.workspaceMenuOpen) {
      setTimeout(() => {
        document.addEventListener('click', this.closeWorkspaceMenu.bind(this), { once: true });
      });
    }
  }

  closeWorkspaceMenu(): void {
    this.workspaceMenuOpen = false;
  }

  selectWorkspace(company: Company): void {
    if (this.currentCompany?.id === company.id) {
      this.workspaceMenuOpen = false;
      return;
    }
    this.currentCompany = company;
    this.companyService.setCurrentCompany(company);
    this.workspaceMenuOpen = false;
    window.location.reload();
  }

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar(): void {
    this.isSidebarOpen = false;
  }

  onMenuItemClick(route: string): void {
    // Notifier le service de navigation pour forcer le rechargement des composants
    this.navigationService.notifyNavigation(route);

    if (window.innerWidth <= 1024) {
      this.closeSidebar();
    }
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        // La navigation vers /login est déjà gérée dans le service
      },
      error: (error) => {
        console.error('Erreur lors de la déconnexion:', error);
        // Même en cas d'erreur, on nettoie les données locales et on navigue
        this.router.navigate(['/login']);
      },
    });
  }
}
