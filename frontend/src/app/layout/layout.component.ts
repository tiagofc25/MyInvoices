import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { TooltipModule } from 'primeng/tooltip';
import { CompanyService } from '../services/company.service';

interface MenuItem {
  label: string;
  route: string;
  icon: string;
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ButtonModule,
    RippleModule,
    TooltipModule
  ],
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
      <div
        *ngIf="isSidebarOpen"
        class="sidebar-overlay"
        (click)="closeSidebar()"
      ></div>

      <!-- Sidebar -->
      <aside
        class="sidebar"
        [class.sidebar-open]="isSidebarOpen"
      >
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

        <!-- Navigation Menu -->
        <nav class="sidebar-nav">
          <div *ngFor="let section of menuSections" class="menu-section">
            <span class="section-title">{{ section.title }}</span>
            <ul class="menu-list">
              <li *ngFor="let item of section.items">
                <a
                  [routerLink]="item.route"
                  routerLinkActive="active"
                  [routerLinkActiveOptions]="{exact: item.route === '/dashboard'}"
                  class="sidebar-menu-item"
                  (click)="onMenuItemClick()"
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
  styles: [`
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
  `]
})
export class LayoutComponent implements OnInit {
  isSidebarOpen = false;
  private companyService = inject(CompanyService);
  private router = inject(Router);
  
  menuSections: MenuSection[] = [
    {
      title: 'Fonctionnalités',
      items: [
        { label: 'Dashboard', route: '/dashboard', icon: 'pi-th-large' },
        { label: 'Factures', route: '/invoices', icon: 'pi-file' },
        { label: 'Produits', route: '/products', icon: 'pi-box' }
      ]
    },
    {
      title: 'Configuration',
      items: [
        { label: 'Entreprise', route: '/company/1', icon: 'pi-building' },
        { label: 'Profil', route: '/profile', icon: 'pi-user' }
      ]
    }
  ];

  ngOnInit(): void {
    // Récupérer l'entreprise courante pour mettre à jour la route
    this.companyService.getCurrentCompany().subscribe({
      next: (company) => {
        if (company?.id) {
          // Mettre à jour la route de l'entreprise avec l'ID réel
          const configSection = this.menuSections.find(s => s.title === 'Configuration');
          if (configSection) {
            const companyItem = configSection.items.find(i => i.label === 'Entreprise');
            if (companyItem) {
              companyItem.route = `/company/${company.id}`;
            }
          }
        }
      },
      error: (error) => {
        console.error('Erreur lors de la récupération de l\'entreprise:', error);
      }
    });
  }

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar(): void {
    this.isSidebarOpen = false;
  }

  onMenuItemClick(): void {
    if (window.innerWidth <= 1024) {
      this.closeSidebar();
    }
  }

  logout(): void {
    this.router.navigate(['/login']);
  }
}
