import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bento-card skeleton-card" [ngClass]="cardClass">
      <div class="card-header">
        <div class="skeleton skeleton-icon"></div>
        <div class="card-title-section">
          <div class="skeleton skeleton-title"></div>
          <div class="skeleton skeleton-count"></div>
        </div>
      </div>
      <div class="card-content">
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .skeleton-card {
      pointer-events: none;
      animation: cardFadeIn 0.4s ease;
      background: #ffffff;
      border-radius: 16px;
      padding: 24px;
      border: 1px solid var(--gray-200);
    }

    @keyframes cardFadeIn {
      from {
        opacity: 0;
        transform: scale(0.98);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }

    .card-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 20px;
    }

    .card-title-section {
      flex: 1;
    }

    .skeleton {
      background: linear-gradient(
        90deg,
        #f0f0f0 0%,
        #e0e0e0 20%,
        #f0f0f0 40%,
        #f0f0f0 100%
      );
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: 8px;
    }

    @keyframes shimmer {
      0% {
        background-position: 200% 0;
      }
      100% {
        background-position: -200% 0;
      }
    }

    .skeleton-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      flex-shrink: 0;
    }

    .skeleton-title {
      height: 20px;
      width: 140px;
      margin-bottom: 8px;
    }

    .skeleton-count {
      height: 16px;
      width: 100px;
    }
  `]
})
export class SkeletonCardComponent {
  @Input() cardClass: string = '';
}

