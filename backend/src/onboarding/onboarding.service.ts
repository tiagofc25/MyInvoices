import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { OnboardingDto } from './dto/onboarding.dto';
import { Company } from 'src/company/entities/company.entity';
import { User } from 'src/users/users.entity';
import { CompanyUser } from 'src/company-user/entities/company-user.entity';
import { Profile } from 'src/profile/entities/profile.entity';
import { CompanyStatus } from 'src/company/enums/company-status.enum';
import { CompanyUserRole } from 'src/company-user/enums/company-user-role.enum';

/**
 * Interface décrivant la réponse de l'onboarding
 * Permet de typer clairement ce qui est retourné au client
 */
export interface OnboardingResponse {
  message: string;
  company: {
    id: number;
    name: string;
    status: CompanyStatus;
  };
  user: {
    id: number;
    email: string;
  };
}

/**
 * Service gérant la logique métier de l'onboarding
 * 
 * Responsabilités :
 * - Créer une entreprise avec le statut "onboarding_pending"
 * - Créer un utilisateur avec un mot de passe hashé
 * - Lier l'utilisateur à l'entreprise avec le rôle "admin"
 * - Garantir l'atomicité via une transaction
 */
@Injectable()
export class OnboardingService {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(CompanyUser)
    private readonly companyUserRepository: Repository<CompanyUser>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Crée une entreprise et son utilisateur administrateur en une seule opération atomique
   * 
   * @param onboardingDto - Les données d'onboarding (entreprise + utilisateur)
   * @returns OnboardingResponse - Les informations de l'entreprise et de l'utilisateur créés
   * @throws BadRequestException - Si l'email est déjà utilisé
   * 
   * @description
   * Cette méthode utilise une transaction pour garantir que :
   * 1. Si la création de l'utilisateur échoue, l'entreprise n'est pas créée
   * 2. Si la liaison échoue, ni l'entreprise ni l'utilisateur ne sont créés
   * 
   * Étapes :
   * 1. Vérification de l'unicité de l'email
   * 2. Hashage du mot de passe (bcrypt avec salt de 10 rounds)
   * 3. Création de l'entreprise avec statut ONBOARDING_PENDING
   * 4. Création de l'utilisateur
   * 5. Création de la liaison avec rôle ADMIN
   */
  async createCompanyWithAdmin(onboardingDto: OnboardingDto): Promise<OnboardingResponse> {
    const { company: companyData, user: userData } = onboardingDto;

    // Vérification préalable : l'email doit être unique
    const existingUser = await this.userRepository.findOne({
      where: { email: userData.email },
    });

    if (existingUser) {
      throw new BadRequestException('Un utilisateur avec cet email existe déjà');
    }

    // Hashage du mot de passe avant la transaction
    // On utilise bcrypt avec un coût de 10 (bon compromis sécurité/performance)
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    // Utilisation d'une transaction pour garantir l'atomicité
    // queryRunner permet de contrôler manuellement le commit/rollback
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Étape 1 : Création de l'entreprise
      // Le statut est automatiquement défini à ONBOARDING_PENDING via l'entité
      const company = queryRunner.manager.create(Company, {
        name: companyData.name,
        siret: '', // Sera complété lors de l'onboarding complet
        status: CompanyStatus.ONBOARDING_PENDING,
      });
      const savedCompany = await queryRunner.manager.save(company);

      // Étape 2 : Création de l'utilisateur
      const user = queryRunner.manager.create(User, {
        email: userData.email,
        password: hashedPassword,
        is_active: true,
      });
      const savedUser = await queryRunner.manager.save(user);

      // Étape 2.5 : Création d'un profil vide associé à l'utilisateur
      const profile = queryRunner.manager.create(Profile, {
        user_id: savedUser.id,
      });
      await queryRunner.manager.save(profile);

      // Étape 3 : Liaison utilisateur-entreprise avec rôle ADMIN
      const companyUser = queryRunner.manager.create(CompanyUser, {
        user_id: savedUser.id,
        company_id: savedCompany.id,
        role: CompanyUserRole.ADMIN,
      });
      await queryRunner.manager.save(companyUser);

      // Si tout s'est bien passé, on valide la transaction
      await queryRunner.commitTransaction();

      // Retour des informations créées (sans données sensibles)
      return {
        message: 'Entreprise et administrateur créés avec succès',
        company: {
          id: savedCompany.id,
          name: savedCompany.name,
          status: savedCompany.status,
        },
        user: {
          id: savedUser.id,
          email: savedUser.email,
        },
      };
    } catch (error) {
      // En cas d'erreur, on annule toutes les opérations
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      // Libération des ressources du queryRunner
      await queryRunner.release();
    }
  }
}

