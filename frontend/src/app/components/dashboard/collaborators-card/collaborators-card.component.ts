import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardCollaboratorSummary } from '../../../models/dashboard.model';

@Component({
  selector: 'app-collaborators-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bento-card collaborators-card" (click)="cardClick.emit()">
      <div class="card-header">
        <div class="card-icon collaborators-icon">
          <i class="pi pi-users"></i>
        </div>
        <div class="card-title-section">
          <h3 class="card-title">Collaborateurs</h3>
          <p class="card-count">{{ count }} membres</p>
        </div>
      </div>
      <div class="card-list">
        <div class="collaborator-item" *ngFor="let collab of collaborators">
          <div class="collaborator-avatar">
            {{ getInitials(collab.firstName, collab.lastName) }}
          </div>
          <div class="collaborator-info">
            <span class="collaborator-name">{{ collab.firstName }} {{ collab.lastName }}</span>
            <span class="collaborator-role">{{ collab.role }}</span>
          </div>
        </div>
        <div *ngIf="!collaborators || collaborators.length === 0" class="empty-state">
          Aucun collaborateur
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

    .collaborators-card {
      --card-gradient-start: #ec4899;
      --card-gradient-end: #db2777;
    }

    .collaborators-icon {
      background-color: #fce7f3;
      color: #db2777;
    }

    .card-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .collaborator-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      background-color: var(--gray-50);
      border-radius: 8px;
      transition: background-color 0.2s ease;
    }

    .collaborator-item:hover {
      background-color: var(--gray-100);
    }

    .collaborator-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, #ec4899, #db2777);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 0.875rem;
      flex-shrink: 0;
    }

    .collaborator-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
      flex: 1;
    }

    .collaborator-name {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--gray-800);
    }

    .collaborator-role {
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
export class CollaboratorsCardComponent {
  @Input() collaborators: DashboardCollaboratorSummary[] = [];
  @Input() count: number = 0;
  @Output() cardClick = new EventEmitter<void>();

  getInitials(firstName: string, lastName: string): string {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  }
}

