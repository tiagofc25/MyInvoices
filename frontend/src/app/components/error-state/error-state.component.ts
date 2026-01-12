import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-error-state',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="error-state">
      <div class="error-icon">
        <i [class]="iconClass"></i>
      </div>
      <h3>{{ title }}</h3>
      <p>{{ message }}</p>
    </div>
  `,
  styles: [`
    .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 48px 24px;
      text-align: center;
    }

    .error-icon {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      background-color: rgba(239, 68, 68, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 24px;
    }

    .error-icon i {
      font-size: 3.5rem;
      color: #ef4444;
    }

    .error-state h3 {
      font-size: 1.25rem;
      font-weight: 600;
      color: var(--gray-800);
      margin: 0 0 12px 0;
    }

    .error-state p {
      font-size: 0.9375rem;
      color: var(--gray-600);
      margin: 0;
      max-width: 500px;
    }
  `]
})
export class ErrorStateComponent {
  @Input() title: string = 'Une erreur est survenue';
  @Input() message: string = 'Impossible de charger les informations demandées.';
  @Input() iconClass: string = 'pi pi-times-circle';
}

