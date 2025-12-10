import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { 
  LucideAngularModule, 
  LayoutDashboard, 
  FileText, 
  Users, 
  Package, 
  Settings, 
  Menu, 
  X,
  LogOut
} from 'lucide-angular';

interface MenuItem {
  label: string;
  route: string;
  icon: any;
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule,
    LucideAngularModule 
  ],
  template: `
    <div class="min-h-screen bg-gray-50">
      <div class="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-30 px-4 py-3">
        <button 
          (click)="toggleSidebar()" 
          class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <lucide-icon [img]="menuIcon" [size]="24" class="text-gray-700"></lucide-icon>
        </button>
      </div>

      <div 
        *ngIf="isSidebarOpen" 
        (click)="closeSidebar()"
        class="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
      ></div>

      <aside 
        [class.translate-x-0]="isSidebarOpen"
        [class.-translate-x-full]="!isSidebarOpen"
        class="fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 z-50 transform transition-transform duration-300 ease-in-out lg:translate-x-0"
      >
        <div class="h-16 flex items-center justify-between px-6 border-b border-gray-200">
          <h1 class="text-xl font-bold text-primary-600">Invoices Grp7</h1>
          <button 
            (click)="closeSidebar()" 
            class="lg:hidden p-2 rounded-lg hover:bg-gray-100"
          >
            <lucide-icon [img]="closeIcon" [size]="20" class="text-gray-700"></lucide-icon>
          </button>
        </div>

        <nav class="flex-1 px-4 py-6 space-y-1">
          <a
            *ngFor="let item of menuItems"
            [routerLink]="item.route"
            routerLinkActive="bg-primary-50 text-primary-700 font-medium"
            [routerLinkActiveOptions]="{exact: item.route === '/dashboard'}"
            (click)="onMobileMenuClick()"
            class="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer group"
          >
            <lucide-icon 
              [img]="item.icon" 
              [size]="20"
              class="text-gray-500 group-hover:text-primary-600"
            ></lucide-icon>
            <span>{{ item.label }}</span>
          </a>
        </nav>

        <div class="border-t border-gray-200 p-4">
          <div class="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 cursor-pointer" (click)="logout()">
            <lucide-icon [img]="logoutIcon" [size]="20" class="text-gray-500"></lucide-icon>
            <span class="text-gray-700">Déconnexion</span>
          </div>
        </div>
      </aside>

      <main class="lg:ml-64 pt-16 lg:pt-0 min-h-screen">
        <div class="p-6 lg:p-8">
          <router-outlet></router-outlet>
        </div>
      </main>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class LayoutComponent {
  isSidebarOpen = false;

  // Assignation des icônes importées aux propriétés de la classe
  readonly menuIcon = Menu;
  readonly closeIcon = X;
  readonly logoutIcon = LogOut;

  menuItems: MenuItem[] = [
    { label: 'Tableau de bord', route: '/dashboard', icon: LayoutDashboard },
    { label: 'Factures', route: '/invoices', icon: FileText },
    { label: 'Clients', route: '/clients', icon: Users },
    { label: 'Produits', route: '/products', icon: Package },
    { label: 'Paramètres', route: '/settings', icon: Settings }
  ];

  constructor(private router: Router) {}

  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  closeSidebar(): void {
    this.isSidebarOpen = false;
  }

  onMobileMenuClick(): void {
    if (window.innerWidth < 1024) {
      this.closeSidebar();
    }
  }

  logout(): void {
    console.log('Logout clicked');
    this.router.navigate(['/login']);
  }
}