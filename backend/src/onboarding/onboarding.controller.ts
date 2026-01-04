import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  ClassSerializerInterceptor,
} from '@nestjs/common';
import { OnboardingService, OnboardingResponse } from './onboarding.service';
import { OnboardingDto } from './dto/onboarding.dto';

/**
 * Contrôleur gérant les routes d'onboarding
 * 
 * @description
 * Ce contrôleur expose une route publique (sans authentification)
 * permettant de créer une entreprise et son premier administrateur.
 * 
 * La route est accessible à /onboarding/register
 * 
 * @example
 * POST /onboarding/register
 * {
 *   "company": { "name": "Ma Super Entreprise" },
 *   "user": { "email": "admin@example.com", "password": "SecurePass1!" }
 * }
 */
@Controller('onboarding')
@UseInterceptors(ClassSerializerInterceptor) // Exclut automatiquement les champs @Exclude() comme le password
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  /**
   * Crée une nouvelle entreprise avec son administrateur
   * 
   * @param onboardingDto - Les données validées de l'entreprise et de l'utilisateur
   * @returns OnboardingResponse - Les informations de l'entreprise et de l'utilisateur créés
   * 
   * @description
   * Cette route est publique car elle permet à de nouveaux utilisateurs de s'inscrire.
   * Elle crée :
   * - Une entreprise avec le statut "onboarding_pending"
   * - Un utilisateur qui devient automatiquement admin de cette entreprise
   * 
   * Le mot de passe est hashé avant d'être stocké en base de données.
   * Une transaction garantit que toutes les opérations réussissent ou échouent ensemble.
   */
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() onboardingDto: OnboardingDto): Promise<OnboardingResponse> {
    return this.onboardingService.createCompanyWithAdmin(onboardingDto);
  }
}

