import { Test, TestingModule } from '@nestjs/testing';
import { CompanyUserController } from './company-user.controller';
import { CompanyUserService } from './company-user.service';
import { CreateCompanyUserDto } from './dto/create-company-user.dto';
import { CompanyUserRole } from './enums/company-user-role.enum';
import { ForbiddenException, NotFoundException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

describe('CompanyUserController', () => {
  let controller: CompanyUserController;
  let companyUserService: CompanyUserService;

  const mockCompanyUserService = {
    findCompaniesByUserWhereAdmin: jest.fn(),
    findAllCompaniesByUser: jest.fn(),
    getUserRoleInCompany: jest.fn(),
    getUsersByCompany: jest.fn(),
    blockUserAccess: jest.fn(),
    unblockUserAccess: jest.fn(),
    createCompanyUser: jest.fn(),
    resendActivationEmail: jest.fn(),
  };

  const mockJwtService = {
    verify: jest.fn(),
    sign: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn().mockReturnValue('test-secret'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CompanyUserController],
      providers: [
        {
          provide: CompanyUserService,
          useValue: mockCompanyUserService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    controller = module.get<CompanyUserController>(CompanyUserController);
    companyUserService = module.get<CompanyUserService>(CompanyUserService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('blockUserAccess', () => {
    const companyId = 1;
    const userId = 2;
    const currentUser = { sub: 1 };

    it('should block user access successfully', async () => {
      mockCompanyUserService.blockUserAccess.mockResolvedValue({ success: true });

      const result = await controller.blockUserAccess(companyId, userId, currentUser);

      expect(companyUserService.blockUserAccess).toHaveBeenCalledWith(
        companyId,
        userId,
        currentUser.sub,
      );
      expect(result).toEqual({ success: true });
    });

    it('should throw ForbiddenException if user is not admin', async () => {
      mockCompanyUserService.blockUserAccess.mockRejectedValue(
        new ForbiddenException('Seuls les administrateurs peuvent bloquer des utilisateurs'),
      );

      await expect(controller.blockUserAccess(companyId, userId, currentUser)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw ForbiddenException if trying to block an admin', async () => {
      mockCompanyUserService.blockUserAccess.mockRejectedValue(
        new ForbiddenException('Les administrateurs ne peuvent pas être bloqués'),
      );

      await expect(controller.blockUserAccess(companyId, userId, currentUser)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw NotFoundException if user not found in company', async () => {
      mockCompanyUserService.blockUserAccess.mockRejectedValue(
        new NotFoundException('Utilisateur non trouvé dans cette entreprise'),
      );

      await expect(controller.blockUserAccess(companyId, userId, currentUser)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('unblockUserAccess', () => {
    const companyId = 1;
    const userId = 2;
    const currentUser = { sub: 1 };

    it('should unblock user access successfully', async () => {
      mockCompanyUserService.unblockUserAccess.mockResolvedValue({ success: true });

      const result = await controller.unblockUserAccess(companyId, userId, currentUser);

      expect(companyUserService.unblockUserAccess).toHaveBeenCalledWith(
        companyId,
        userId,
        currentUser.sub,
      );
      expect(result).toEqual({ success: true });
    });

    it('should throw ForbiddenException if user is not admin', async () => {
      mockCompanyUserService.unblockUserAccess.mockRejectedValue(
        new ForbiddenException('Seuls les administrateurs peuvent débloquer des utilisateurs'),
      );

      await expect(controller.unblockUserAccess(companyId, userId, currentUser)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw NotFoundException if user not found in company', async () => {
      mockCompanyUserService.unblockUserAccess.mockRejectedValue(
        new NotFoundException('Utilisateur non trouvé dans cette entreprise'),
      );

      await expect(controller.unblockUserAccess(companyId, userId, currentUser)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('createCompanyUser', () => {
    const companyId = 1;
    const currentUser = { sub: 1 };
    const createCompanyUserDto: CreateCompanyUserDto = {
      email: 'newuser@example.com',
      role: CompanyUserRole.MEMBER,
    };

    it('should create a new collaborator for existing user', async () => {
      const mockResponse = {
        id: 2,
        email: 'newuser@example.com',
        role: CompanyUserRole.MEMBER,
        firstName: 'John',
        lastName: 'Doe',
        createdAt: new Date(),
        isBlocked: false,
      };

      mockCompanyUserService.createCompanyUser.mockResolvedValue(mockResponse);

      const result = await controller.createCompanyUser(companyId, createCompanyUserDto, currentUser);

      expect(companyUserService.createCompanyUser).toHaveBeenCalledWith(
        companyId,
        createCompanyUserDto,
        currentUser.sub,
      );
      expect(result).toEqual(mockResponse);
      expect(result.email).toBe('newuser@example.com');
      expect(result.role).toBe(CompanyUserRole.MEMBER);
    });

    it('should create a pending user if email does not exist', async () => {
      const mockPendingUser = {
        id: 3,
        email: 'pending@example.com',
        role: CompanyUserRole.VIEWER,
        firstName: null,
        lastName: null,
        createdAt: new Date(),
        isBlocked: false,
      };

      mockCompanyUserService.createCompanyUser.mockResolvedValue(mockPendingUser);

      const dto: CreateCompanyUserDto = {
        email: 'pending@example.com',
        role: CompanyUserRole.VIEWER,
      };

      const result = await controller.createCompanyUser(companyId, dto, currentUser);

      expect(result).toEqual(mockPendingUser);
      expect(result.firstName).toBeNull();
      expect(result.lastName).toBeNull();
    });

    it('should throw ForbiddenException if user is not admin', async () => {
      mockCompanyUserService.createCompanyUser.mockRejectedValue(
        new ForbiddenException('Seuls les administrateurs peuvent ajouter des collaborateurs'),
      );

      await expect(
        controller.createCompanyUser(companyId, createCompanyUserDto, currentUser),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw BadRequestException if user already in company', async () => {
      mockCompanyUserService.createCompanyUser.mockRejectedValue(
        new BadRequestException('Cet utilisateur fait déjà partie de l\'entreprise'),
      );

      await expect(
        controller.createCompanyUser(companyId, createCompanyUserDto, currentUser),
      ).rejects.toThrow(BadRequestException);
    });

    it('should accept different roles (admin, member, viewer)', async () => {
      const roles = [CompanyUserRole.ADMIN, CompanyUserRole.MEMBER, CompanyUserRole.VIEWER];

      for (const role of roles) {
        const dto: CreateCompanyUserDto = {
          email: `user-${role}@example.com`,
          role,
        };

        mockCompanyUserService.createCompanyUser.mockResolvedValue({
          id: 1,
          email: dto.email,
          role,
          firstName: null,
          lastName: null,
          createdAt: new Date(),
          isBlocked: false,
        });

        const result = await controller.createCompanyUser(companyId, dto, currentUser);

        expect(result.role).toBe(role);
      }
    });
  });

  describe('resendActivationEmail', () => {
    const companyId = 1;
    const userId = 2;
    const currentUser = { sub: 1 };

    it('should resend activation email successfully', async () => {
      mockCompanyUserService.resendActivationEmail.mockResolvedValue({
        message: 'Email d\'activation renvoyé avec succès',
      });

      const result = await controller.resendActivationEmail(companyId, userId, currentUser);

      expect(companyUserService.resendActivationEmail).toHaveBeenCalledWith(
        companyId,
        userId,
        currentUser.sub,
      );
      expect(result).toEqual({
        message: 'Email d\'activation renvoyé avec succès',
      });
    });

    it('should throw ForbiddenException if user is not admin', async () => {
      mockCompanyUserService.resendActivationEmail.mockRejectedValue(
        new ForbiddenException('Seuls les administrateurs peuvent renvoyer des emails d\'activation'),
      );

      await expect(
        controller.resendActivationEmail(companyId, userId, currentUser),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException if user not found', async () => {
      mockCompanyUserService.resendActivationEmail.mockRejectedValue(
        new NotFoundException('Utilisateur non trouvé'),
      );

      await expect(
        controller.resendActivationEmail(companyId, userId, currentUser),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if user already activated', async () => {
      mockCompanyUserService.resendActivationEmail.mockRejectedValue(
        new BadRequestException('Cet utilisateur a déjà activé son compte'),
      );

      await expect(
        controller.resendActivationEmail(companyId, userId, currentUser),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('getAdminCompanies', () => {
    const currentUser = { sub: 1 };

    it('should return companies where user is admin', async () => {
      const mockCompanies = [
        { id: 1, name: 'Company 1', status: 'active' },
        { id: 2, name: 'Company 2', status: 'active' },
      ];

      mockCompanyUserService.findCompaniesByUserWhereAdmin.mockResolvedValue(mockCompanies);

      const result = await controller.getAdminCompanies(currentUser);

      expect(companyUserService.findCompaniesByUserWhereAdmin).toHaveBeenCalledWith(currentUser.sub);
      expect(result).toEqual(mockCompanies);
      expect(result).toHaveLength(2);
    });

    it('should return empty array if user has no admin companies', async () => {
      mockCompanyUserService.findCompaniesByUserWhereAdmin.mockResolvedValue([]);

      const result = await controller.getAdminCompanies(currentUser);

      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });
  });

  describe('getUserCompanies', () => {
    const userId = 1;

    it('should return all companies with user role', async () => {
      const mockCompaniesWithRole = [
        { id: 1, name: 'Company 1', role: CompanyUserRole.ADMIN },
        { id: 2, name: 'Company 2', role: CompanyUserRole.MEMBER },
      ];

      mockCompanyUserService.findAllCompaniesByUser.mockResolvedValue(mockCompaniesWithRole);

      const result = await controller.getUserCompanies(userId);

      expect(companyUserService.findAllCompaniesByUser).toHaveBeenCalledWith(userId);
      expect(result).toEqual(mockCompaniesWithRole);
      expect(result[0].role).toBe(CompanyUserRole.ADMIN);
      expect(result[1].role).toBe(CompanyUserRole.MEMBER);
    });
  });

  describe('getUserRoleInCompany', () => {
    const companyId = 1;
    const userId = 2;

    it('should return user role in company', async () => {
      mockCompanyUserService.getUserRoleInCompany.mockResolvedValue(CompanyUserRole.MEMBER);

      const result = await controller.getUserRoleInCompany(companyId, userId);

      expect(companyUserService.getUserRoleInCompany).toHaveBeenCalledWith(userId, companyId);
      expect(result).toEqual({ role: CompanyUserRole.MEMBER });
    });

    it('should return null role if user not in company', async () => {
      mockCompanyUserService.getUserRoleInCompany.mockResolvedValue(null);

      const result = await controller.getUserRoleInCompany(companyId, userId);

      expect(result).toEqual({ role: null });
    });
  });

  describe('getCompanyUsers', () => {
    const companyId = 1;

    it('should return all users in company', async () => {
      const mockUsers = [
        {
          id: 1,
          email: 'user1@example.com',
          role: CompanyUserRole.ADMIN,
          firstName: 'John',
          lastName: 'Doe',
          createdAt: new Date(),
          isBlocked: false,
          accountStatus: 'active',
        },
        {
          id: 2,
          email: 'user2@example.com',
          role: CompanyUserRole.MEMBER,
          firstName: 'Jane',
          lastName: 'Smith',
          createdAt: new Date(),
          isBlocked: false,
          accountStatus: 'active',
        },
      ];

      mockCompanyUserService.getUsersByCompany.mockResolvedValue(mockUsers);

      const result = await controller.getCompanyUsers(companyId);

      expect(companyUserService.getUsersByCompany).toHaveBeenCalledWith(companyId);
      expect(result).toEqual(mockUsers);
      expect(result).toHaveLength(2);
    });
  });
});

