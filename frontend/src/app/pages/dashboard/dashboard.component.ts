import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CardModule],
  template: `
    <div class="dashboard">
      <h1 class="page-title">Dashboard</h1>
      <p class="page-subtitle">Bienvenue sur votre tableau de bord</p>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon" style="background-color: var(--primary-100); color: var(--primary-600);">
            <i class="pi pi-file"></i>
          </div>
          <div class="stat-content">
            <span class="stat-value">24</span>
            <span class="stat-label">Factures ce mois</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon" style="background-color: #e8f5e9; color: #4caf50;">
            <i class="pi pi-check-circle"></i>
          </div>
          <div class="stat-content">
            <span class="stat-value">18</span>
            <span class="stat-label">Factures payées</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon" style="background-color: #fff3e0; color: #ff9800;">
            <i class="pi pi-clock"></i>
          </div>
          <div class="stat-content">
            <span class="stat-value">6</span>
            <span class="stat-label">En attente</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon" style="background-color: #e3f2fd; color: #2196f3;">
            <i class="pi pi-euro"></i>
          </div>
          <div class="stat-content">
            <span class="stat-value">12,450€</span>
            <span class="stat-label">Chiffre d'affaires</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard {
      animation: fadeIn 0.3s ease;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .page-title {
      font-size: 1.75rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 4px 0;
    }

    .page-subtitle {
      font-size: 0.9375rem;
      color: var(--gray-500);
      margin: 0 0 32px 0;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 20px;
    }

    .stat-card {
      background: #ffffff;
      border-radius: 12px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 16px;
      border: 1px solid var(--gray-200);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
    }

    .stat-icon {
      width: 52px;
      height: 52px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
    }

    .stat-content {
      display: flex;
      flex-direction: column;
    }

    .stat-value {
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--gray-800);
    }

    .stat-label {
      font-size: 0.875rem;
      color: var(--gray-500);
    }
  `]
})
export class DashboardComponent {}

