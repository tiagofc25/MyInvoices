import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompanyUser } from './entities/company-user.entity';
import { Company } from 'src/company/entities/company.entity';
import { CompanyUserRole } from './enums/company-user-role.enum';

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
}

