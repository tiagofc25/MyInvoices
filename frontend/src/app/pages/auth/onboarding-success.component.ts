import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import confetti from 'canvas-confetti';

@Component({
  selector: 'app-onboarding-success',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    RippleModule
  ],
  template: `
    <div class="success-page">
      <div class="success-container">
        <!-- Confetti Canvas will be appended here -->
        <div class="hero-section">
          <div class="success-icon">
            <i class="pi pi-check-circle"></i>
          </div>
          <h1>Votre entreprise a bien été complétée</h1>
          <p>
            Commencer à utiliser My Invoice pour simplifier vos relations clients 
            et envoyer vos factures en toute sérénité
          </p>
          <button
            pButton
            pRipple
            type="button"
            label="Continuer vers le dashboard"
            icon="pi pi-arrow-right"
            iconPos="right"
            (click)="navigateToDashboard()"
            class="cta-button"
          ></button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .success-page {
      min-height: 100vh;
      background: linear-gradient(135deg, var(--primary-50) 0%, var(--gray-50) 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      position: relative;
      overflow: hidden;
    }

    .success-container {
      width: 100%;
      max-width: 700px;
      background: #ffffff;
      border-radius: 20px;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
      overflow: hidden;
      position: relative;
      z-index: 1;
    }

    .hero-section {
      padding: 80px 48px;
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
    }

    .success-icon {
      width: 120px;
      height: 120px;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: scaleIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      box-shadow: 0 10px 30px rgba(16, 185, 129, 0.3);
    }

    .success-icon i {
      font-size: 4rem;
      color: #ffffff;
    }

    @keyframes scaleIn {
      0% {
        transform: scale(0);
        opacity: 0;
      }
      100% {
        transform: scale(1);
        opacity: 1;
      }
    }

    .hero-section h1 {
      font-size: 2rem;
      font-weight: 700;
      color: #000000;
      margin: 0;
      line-height: 1.3;
      animation: fadeInUp 0.6s ease-out 0.2s backwards;
    }

    .hero-section p {
      font-size: 1.125rem;
      color: #000000;
      margin: 0;
      max-width: 500px;
      line-height: 1.6;
      animation: fadeInUp 0.6s ease-out 0.3s backwards;
    }

    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .cta-button {
      margin-top: 16px;
      padding: 16px 48px;
      background-color: var(--primary-500);
      border: none;
      border-radius: 12px;
      font-size: 1.125rem;
      font-weight: 600;
      color: #ffffff;
      cursor: pointer;
      transition: all 0.3s ease;
      animation: fadeInUp 0.6s ease-out 0.4s backwards;
      box-shadow: 0 4px 14px rgba(99, 102, 241, 0.4);
    }

    .cta-button:hover {
      background-color: var(--primary-600);
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(99, 102, 241, 0.5);
    }

    .cta-button:active {
      transform: translateY(0);
    }

    :host ::ng-deep .cta-button .p-button-label {
      font-weight: 600;
    }

    @media (max-width: 768px) {
      .hero-section {
        padding: 60px 32px;
        gap: 20px;
      }

      .success-icon {
        width: 100px;
        height: 100px;
      }

      .success-icon i {
        font-size: 3rem;
      }

      .hero-section h1 {
        font-size: 1.5rem;
      }

      .hero-section p {
        font-size: 1rem;
      }

      .cta-button {
        padding: 14px 32px;
        font-size: 1rem;
      }
    }
  `]
})
export class OnboardingSuccessComponent implements OnInit {
  constructor(private router: Router) {}

  ngOnInit(): void {
    this.launchConfetti();
  }

  launchConfetti(): void {
    // Configuration des confettis - lancés depuis les côtés
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) => {
      return Math.random() * (max - min) + min;
    };

    const interval: any = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);

      // Confettis depuis la gauche
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0, 0.3), y: Math.random() - 0.2 },
        colors: ['#6366f1', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b']
      });

      // Confettis depuis la droite
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 1), y: Math.random() - 0.2 },
        colors: ['#6366f1', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b']
      });
    }, 250);
  }

  navigateToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }
}

