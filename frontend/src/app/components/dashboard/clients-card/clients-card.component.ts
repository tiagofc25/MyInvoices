import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ClientSummary {
  companyName: string;
  email: string;
}

@Component({
  selector: 'app-clients-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bento-card clients-card" (click)="cardClick.emit()">
      <div class="card-header">
        <div class="card-icon clients-icon">
          <i class="pi pi-building"></i>
        </div>
        <div class="card-title-section">
          <h3 class="card-title">Clients</h3>
          <p class="card-count">{{ count }} clients</p>
        </div>
      </div>
      <div class="card-list">
        <div class="client-item" *ngFor="let client of clients">
          <div class="client-info">
            <span class="client-name">{{ client.companyName }}</span>
            <span class="client-email">{{ client.email }}</span>
          </div>
        </div>
        <div *ngIf="!clients || clients.length === 0" class="empty-state">
          Aucun client
        </div>
      </div>
    </div>
  `,
  styles: [`
    .bento-card {
      background: #ffffff;
      border-radius: 16px;
      padding: 24px;
      border: 1px solid var(--gray-200);
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
    }

    .bento-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--card-gradient-start), var(--card-gradient-end));
      transform: scaleX(0);
      transition: transform 0.3s ease;
    }

    .bento-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
    }

    .bento-card:hover::before {
      transform: scaleX(1);
    }

    .card-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 20px;
    }

    .card-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      flex-shrink: 0;
    }

    .card-title-section {
      flex: 1;
    }

    .card-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 4px 0;
    }

    .card-count {
      font-size: 0.875rem;
      color: var(--gray-500);
      margin: 0;
    }

    .clients-card {
      --card-gradient-start: #6366f1;
      --card-gradient-end: #4f46e5;
    }

    .clients-icon {
      background-color: #e0e7ff;
      color: #4f46e5;
    }

    .card-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .client-item {
      display: flex;
      align-items: center;
      padding: 12px;
      background-color: var(--gray-50);
      border-radius: 8px;
      transition: background-color 0.2s ease;
    }

    .client-item:hover {
      background-color: var(--gray-100);
    }

    .client-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1;
    }

    .client-name {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--gray-800);
    }

    .client-email {
      font-size: 0.8125rem;
      color: var(--gray-500);
    }

    .empty-state {
      padding: 20px;
      text-align: center;
      color: var(--gray-400);
      font-size: 0.875rem;
    }
  `]
})
export class ClientsCardComponent {
  @Input() clients: ClientSummary[] = [];
  @Input() count: number = 0;
  @Output() cardClick = new EventEmitter<void>();
}

