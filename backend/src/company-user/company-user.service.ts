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
}

