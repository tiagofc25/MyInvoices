import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { OnboardingController } from './onboarding.controller';
import { OnboardingService } from './onboarding.service';
import { Company } from 'src/company/entities/company.entity';
import { User } from 'src/users/users.entity';
import { CompanyUser } from 'src/company-user/entities/company-user.entity';
import { Profile } from 'src/profile/entities/profile.entity';

/**
 * Module d'onboarding
 * 
 * @description
 * Ce module gère la création initiale d'une entreprise avec son administrateur.
 * Il est indépendant des modules Auth et Company pour respecter le principe
 * de responsabilité unique (SRP).
 * 
 * Dépendances :
 * - TypeOrmModule : Accès aux repositories Company, User, CompanyUser
 * 
 * Exports :
 * - OnboardingService : Peut être réutilisé par d'autres modules si nécessaire
 */
@Module({
  imports: [
    // Injection des repositories nécessaires
    TypeOrmModule.forFeature([Company, User, CompanyUser, Profile]),
  ],
  controllers: [OnboardingController],
  providers: [OnboardingService],
  exports: [OnboardingService],
})
export class OnboardingModule {}

