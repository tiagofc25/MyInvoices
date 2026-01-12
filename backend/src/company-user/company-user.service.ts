import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompanyUser } from './entities/company-user.entity';
import { Company } from 'src/company/entities/company.entity';
import { User } from 'src/users/users.entity';
import { CompanyUserRole } from './enums/company-user-role.enum';
import { CompanyWithRoleDto } from './dto/company-with-role.dto';
import { CreateCompanyUserDto } from './dto/create-company-user.dto';
import { UsersService } from 'src/users/users.service';
import { MailService } from 'src/mail/mail.service';
import * as crypto from 'crypto';

@Injectable()
export class CompanyUserService {
  constructor(
    @InjectRepository(CompanyUser)
    private companyUserRepository: Repository<CompanyUser>,
    @InjectRepository(Company)
    private companyRepository: Repository<Company>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private usersService: UsersService,
    private mailService: MailService,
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
      isBlocked: cu.is_blocked,
      accountStatus: cu.user.account_status,
    }));
  }

  /**
   * Bloque l'accès d'un utilisateur à une company
   * @param companyId - L'ID de la company
   * @param userId - L'ID de l'utilisateur à bloquer
   * @param requestingUserId - L'ID de l'utilisateur qui fait la requête (doit être admin)
   * @throws ForbiddenException si l'utilisateur n'est pas admin ou essaie de bloquer un autre admin
   */
  async blockUserAccess(companyId: number, userId: number, requestingUserId: number): Promise<{ success: boolean }> {
    // Vérifier que l'utilisateur qui fait la requête est admin
    const isAdmin = await this.isUserAdminOfCompany(requestingUserId, companyId);
    if (!isAdmin) {
      throw new ForbiddenException('Seuls les administrateurs peuvent bloquer des utilisateurs');
    }

    // Récupérer l'association company-user
    const companyUser = await this.companyUserRepository.findOne({
      where: {
        user_id: userId,
        company_id: companyId,
      },
    });

    if (!companyUser) {
      throw new NotFoundException('Utilisateur non trouvé dans cette entreprise');
    }

    // Ne pas permettre de bloquer un admin
    if (companyUser.role === CompanyUserRole.ADMIN) {
      throw new ForbiddenException('Les administrateurs ne peuvent pas être bloqués');
    }

    // Bloquer l'utilisateur
    companyUser.is_blocked = true;
    await this.companyUserRepository.save(companyUser);

    return { success: true };
  }

  /**
   * Débloque l'accès d'un utilisateur à une company
   * @param companyId - L'ID de la company
   * @param userId - L'ID de l'utilisateur à débloquer
   * @param requestingUserId - L'ID de l'utilisateur qui fait la requête (doit être admin)
   * @throws ForbiddenException si l'utilisateur n'est pas admin
   */
  async unblockUserAccess(companyId: number, userId: number, requestingUserId: number): Promise<{ success: boolean }> {
    // Vérifier que l'utilisateur qui fait la requête est admin
    const isAdmin = await this.isUserAdminOfCompany(requestingUserId, companyId);
    if (!isAdmin) {
      throw new ForbiddenException('Seuls les administrateurs peuvent débloquer des utilisateurs');
    }

    // Récupérer l'association company-user
    const companyUser = await this.companyUserRepository.findOne({
      where: {
        user_id: userId,
        company_id: companyId,
      },
    });

    if (!companyUser) {
      throw new NotFoundException('Utilisateur non trouvé dans cette entreprise');
    }

    // Débloquer l'utilisateur
    companyUser.is_blocked = false;
    await this.companyUserRepository.save(companyUser);

    return { success: true };
  }

  /**
   * Crée un nouveau collaborateur pour une entreprise
   * Si l'email existe déjà : ajoute l'utilisateur à l'entreprise et envoie un email d'invitation
   * Si l'email n'existe pas : crée un utilisateur en attente et envoie un email d'activation
   * @param companyId - L'ID de l'entreprise
   * @param dto - Les données du nouveau collaborateur
   * @param requestingUserId - L'ID de l'utilisateur qui fait la requête (doit être admin)
   */
  async createCompanyUser(companyId: number, dto: CreateCompanyUserDto, requestingUserId: number) {
    // Vérifier que l'utilisateur qui fait la requête est admin
    const isAdmin = await this.isUserAdminOfCompany(requestingUserId, companyId);
    if (!isAdmin) {
      throw new ForbiddenException('Seuls les administrateurs peuvent ajouter des collaborateurs');
    }

    // Récupérer l'entreprise
    const company = await this.companyRepository.findOne({ where: { id: companyId } });
    if (!company) {
      throw new NotFoundException('Entreprise non trouvée');
    }

    // Récupérer l'utilisateur qui fait la requête pour le nom
    const requestingUser = await this.usersService.findByIdWithProfile(requestingUserId);

    // Vérifier si l'email existe déjà
    let user = await this.usersService.findOne(dto.email);

    if (user) {
      // L'utilisateur existe déjà
      // Vérifier s'il n'est pas déjà dans l'entreprise
      const existingCompanyUser = await this.companyUserRepository.findOne({
        where: {
          user_id: user.id,
          company_id: companyId,
        },
      });

      if (existingCompanyUser) {
        throw new BadRequestException('Cet utilisateur fait déjà partie de l\'entreprise');
      }

      // Ajouter l'utilisateur à l'entreprise
      const companyUser = this.companyUserRepository.create({
        user_id: user.id,
        company_id: companyId,
        role: dto.role,
        is_blocked: false,
      });
      await this.companyUserRepository.save(companyUser);

      // Envoyer un email d'invitation
      const inviterName = requestingUser?.profile?.first_name && requestingUser?.profile?.last_name
        ? `${requestingUser.profile.first_name} ${requestingUser.profile.last_name}`
        : requestingUser?.email || 'Un administrateur';

      const recipientName = user.profile?.first_name && user.profile?.last_name
        ? `${user.profile.first_name} ${user.profile.last_name}`
        : user.email.split('@')[0];

      await this.mailService.sendInvitationEmail({
        recipientEmail: user.email,
        recipientName,
        companyName: company.name,
        inviterName,
        role: dto.role,
      });

      return {
        id: user.id,
        email: user.email,
        role: dto.role,
        firstName: user.profile?.first_name || null,
        lastName: user.profile?.last_name || null,
        createdAt: companyUser.created_at,
        isBlocked: false,
      };
    } else {
      // L'utilisateur n'existe pas, créer un compte en attente
      // Générer un token d'activation
      const activationToken = crypto.randomBytes(32).toString('hex');
      const tokenExpiry = new Date();
      tokenExpiry.setHours(tokenExpiry.getHours() + 48); // Token valide 48h

      // Créer l'utilisateur en attente
      const newUser = await this.usersService.createPendingUser(dto.email, activationToken, tokenExpiry);

      // Ajouter l'utilisateur à l'entreprise
      const companyUser = this.companyUserRepository.create({
        user_id: newUser.id,
        company_id: companyId,
        role: dto.role,
        is_blocked: false,
      });
      await this.companyUserRepository.save(companyUser);

      // Envoyer un email d'activation
      await this.mailService.sendActivationEmail({
        recipientEmail: newUser.email,
        companyName: company.name,
        activationToken,
        role: dto.role,
      });

      return {
        id: newUser.id,
        email: newUser.email,
        role: dto.role,
        firstName: null,
        lastName: null,
        createdAt: companyUser.created_at,
        isBlocked: false,
      };
    }
  }

  /**
   * Renvoie l'email d'activation à un utilisateur en attente
   * @param companyId - L'ID de l'entreprise
   * @param userId - L'ID de l'utilisateur
   * @param requestingUserId - L'ID de l'utilisateur qui fait la requête (doit être admin)
   */
  async resendActivationEmail(companyId: number, userId: number, requestingUserId: number): Promise<{ message: string }> {
    // Vérifier que l'utilisateur qui fait la requête est admin
    const isAdmin = await this.isUserAdminOfCompany(requestingUserId, companyId);
    if (!isAdmin) {
      throw new ForbiddenException('Seuls les administrateurs peuvent renvoyer des emails d\'activation');
    }

    // Récupérer l'utilisateur avec ses relations
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['profile'],
    });

    if (!user) {
      throw new NotFoundException('Utilisateur non trouvé');
    }

    // Vérifier que l'utilisateur est bien en attente d'activation
    if (user.account_status !== 'pending') {
      throw new BadRequestException('Cet utilisateur a déjà activé son compte');
    }

    // Vérifier que l'utilisateur fait partie de l'entreprise
    const companyUser = await this.companyUserRepository.findOne({
      where: {
        user_id: userId,
        company_id: companyId,
      },
    });

    if (!companyUser) {
      throw new NotFoundException('Utilisateur non trouvé dans cette entreprise');
    }

    // Récupérer l'entreprise
    const company = await this.companyRepository.findOne({ where: { id: companyId } });
    if (!company) {
      throw new NotFoundException('Entreprise non trouvée');
    }

    // Générer un nouveau token d'activation
    const activationToken = crypto.randomBytes(32).toString('hex');
    const tokenExpiry = new Date();
    tokenExpiry.setHours(tokenExpiry.getHours() + 48); // Token valide 48h

    // Mettre à jour le token et son expiration
    user.activation_token = activationToken;
    user.token_expiry = tokenExpiry;
    await this.userRepository.save(user);

    // Renvoyer l'email d'activation
    await this.mailService.sendActivationEmail({
      recipientEmail: user.email,
      companyName: company.name,
      activationToken,
      role: companyUser.role,
    });

    return { message: 'Email d\'activation renvoyé avec succès' };
  }
}

