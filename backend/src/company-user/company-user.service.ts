import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompanyUser } from './entities/company-user.entity';
import { Company } from 'src/company/entities/company.entity';
import { CompanyUserRole } from './enums/company-user-role.enum';
import { CompanyWithRoleDto } from './dto/company-with-role.dto';

@Injectable()
export class CompanyUserService {
  constructor(
    @InjectRepository(CompanyUser)
    private companyUserRepository: Repository<CompanyUser>,
    @InjectRepository(Company)
    private companyRepository: Repository<Company>,
  ) {}

  /**
   * Récupère toutes les companies où l'utilisateur est admin
   * @param userId - L'ID de l'utilisateur
   * @returns Array of companies where user is admin
   */
  async findCompaniesByUserWhereAdmin(userId: number): Promise<Company[]> {
    const companyUsers = await this.companyUserRepository.find({
      where: {
        user_id: userId,
        role: CompanyUserRole.ADMIN,
      },
      relations: ['company'],
    });

    return companyUsers.map((cu) => cu.company);
  }

  /**
   * Récupère toutes les companies où l'utilisateur est associé (admin ou membre)
   * avec le rôle de l'utilisateur intégré dans chaque company
   * @param userId - L'ID de l'utilisateur
   * @returns Array of companies with user role integrated
   */
  async findAllCompaniesByUser(userId: number): Promise<CompanyWithRoleDto[]> {
    const companyUsers = await this.companyUserRepository.find({
      where: {
        user_id: userId,
      },
      relations: ['company'],
    });

    return companyUsers.map((cu) => ({
      ...cu.company,
      role: cu.role,
    }));
  }

  /**
   * Vérifie si un utilisateur est admin d'une company spécifique
   * @param userId - L'ID de l'utilisateur
   * @param companyId - L'ID de la company
   * @returns true si l'utilisateur est admin, false sinon
   */
  async isUserAdminOfCompany(userId: number, companyId: number): Promise<boolean> {
    const companyUser = await this.companyUserRepository.findOne({
      where: {
        user_id: userId,
        company_id: companyId,
        role: CompanyUserRole.ADMIN,
      },
    });

    return !!companyUser;
  }

  /**
   * Récupère le rôle d'un utilisateur dans une company spécifique
   * @param userId - L'ID de l'utilisateur
   * @param companyId - L'ID de la company
   * @returns Le rôle de l'utilisateur dans la company ou null si non trouvé
   */
  async getUserRoleInCompany(
    userId: number,
    companyId: number,
  ): Promise<CompanyUserRole | null> {
    const companyUser = await this.companyUserRepository.findOne({
      where: {
        user_id: userId,
        company_id: companyId,
      },
    });

    return companyUser ? companyUser.role : null;
  }

  /**
   * Récupère tous les utilisateurs d'une company spécifique avec leur rôle et informations de profil
   * @param companyId - L'ID de la company
   * @returns Array of users with their roles in the company
   */
  async getUsersByCompany(companyId: number) {
    const companyUsers = await this.companyUserRepository.find({
      where: {
        company_id: companyId,
      },
      relations: ['user', 'user.profile'],
    });

    return companyUsers.map((cu) => ({
      id: cu.user.id,
      email: cu.user.email,
      role: cu.role,
      firstName: cu.user.profile?.first_name || null,
      lastName: cu.user.profile?.last_name || null,
      createdAt: cu.created_at,
    }));
  }
}

