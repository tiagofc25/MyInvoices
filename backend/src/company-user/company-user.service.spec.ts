import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompanyUserService } from './company-user.service';
import { CompanyUser } from './entities/company-user.entity';
import { Company } from '../company/entities/company.entity';
import { User } from '../users/users.entity';
import { UsersService } from '../users/users.service';
import { MailService } from '../mail/mail.service';
import { CompanyUserRole } from './enums/company-user-role.enum';
import { CreateCompanyUserDto } from './dto/create-company-user.dto';
import { ForbiddenException, NotFoundException, BadRequestException } from '@nestjs/common';

type MockRepository<T> = {
  find: jest.Mock;
  findOne: jest.Mock;
  create: jest.Mock;
  save: jest.Mock;
  update: jest.Mock;
};

const createMockRepository = <T>(): MockRepository<T> => ({
  find: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
});

describe('CompanyUserService', () => {
  let service: CompanyUserService;
  let companyUserRepository: MockRepository<CompanyUser>;
  let companyRepository: MockRepository<Company>;
  let userRepository: MockRepository<User>;
  let usersService: UsersService;
  let mailService: MailService;

  const mockCompany: Company = {
    id: 1,
    name: 'Test Company',
    legal_form: 'SASU',
    siret: '12345678901234',
    email: 'test@company.fr',
    status: 'active',
  } as Company;

  const mockUser: User = {
    id: 1,
    email: 'admin@example.com',
    password: 'hashedPassword',
    is_active: true,
    account_status: 'active',
    profile: {
      id: 1,
      first_name: 'Admin',
      last_name: 'User',
    },
  } as User;

  const mockMemberUser: User = {
    id: 2,
    email: 'member@example.com',
    password: 'hashedPassword',
    is_active: true,
    account_status: 'active',
    profile: {
      id: 2,
      first_name: 'Member',
      last_name: 'User',
    },
  } as User;

  const mockPendingUser: User = {
    id: 3,
    email: 'pending@example.com',
    password: null,
    is_active: false,
    account_status: 'pending',
    activation_token: 'token-123',
    token_expiry: new Date(Date.now() + 48 * 60 * 60 * 1000),
    profile: null,
  } as User;

  const mockCompanyUser: CompanyUser = {
    id: 1,
    user_id: 1,
    company_id: 1,
    role: CompanyUserRole.ADMIN,
    is_blocked: false,
    created_at: new Date(),
    updated_at: new Date(),
    user: mockUser,
    company: mockCompany,
  } as CompanyUser;

  const mockMemberCompanyUser: CompanyUser = {
    id: 2,
    user_id: 2,
    company_id: 1,
    role: CompanyUserRole.MEMBER,
    is_blocked: false,
    created_at: new Date(),
    updated_at: new Date(),
    user: mockMemberUser,
    company: mockCompany,
  } as CompanyUser;

  const mockUsersService = {
    findOne: jest.fn(),
    findById: jest.fn(),
    findByIdWithProfile: jest.fn(),
    createPendingUser: jest.fn(),
  };

  const mockMailService = {
    sendInvitationEmail: jest.fn(),
    sendActivationEmail: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CompanyUserService,
        {
          provide: getRepositoryToken(CompanyUser),
          useFactory: createMockRepository,
        },
        {
          provide: getRepositoryToken(Company),
          useFactory: createMockRepository,
        },
        {
          provide: getRepositoryToken(User),
          useFactory: createMockRepository,
        },
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: MailService,
          useValue: mockMailService,
        },
      ],
    }).compile();

    service = module.get<CompanyUserService>(CompanyUserService);
    companyUserRepository = module.get(getRepositoryToken(CompanyUser));
    companyRepository = module.get(getRepositoryToken(Company));
    userRepository = module.get(getRepositoryToken(User));
    usersService = module.get<UsersService>(UsersService);
    mailService = module.get<MailService>(MailService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findCompaniesByUserWhereAdmin', () => {
    it('should return companies where user is admin', async () => {
      const adminCompanyUsers = [mockCompanyUser];
      companyUserRepository.find.mockResolvedValue(adminCompanyUsers);

      const result = await service.findCompaniesByUserWhereAdmin(1);

      expect(companyUserRepository.find).toHaveBeenCalledWith({
        where: {
          user_id: 1,
          role: CompanyUserRole.ADMIN,
        },
        relations: ['company'],
      });
      expect(result).toEqual([mockCompany]);
      expect(result).toHaveLength(1);
    });

    it('should return empty array if user has no admin companies', async () => {
      companyUserRepository.find.mockResolvedValue([]);

      const result = await service.findCompaniesByUserWhereAdmin(999);

      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });
  });

  describe('findAllCompaniesByUser', () => {
    it('should return all companies with user role', async () => {
      const companyUsers = [mockCompanyUser, mockMemberCompanyUser];
      companyUserRepository.find.mockResolvedValue(companyUsers);

      const result = await service.findAllCompaniesByUser(1);

      expect(companyUserRepository.find).toHaveBeenCalledWith({
        where: {
          user_id: 1,
        },
        relations: ['company'],
      });
      expect(result).toHaveLength(2);
      expect(result[0].role).toBe(CompanyUserRole.ADMIN);
      expect(result[1].role).toBe(CompanyUserRole.MEMBER);
    });
  });

  describe('isUserAdminOfCompany', () => {
    it('should return true if user is admin', async () => {
      companyUserRepository.findOne.mockResolvedValue(mockCompanyUser);

      const result = await service.isUserAdminOfCompany(1, 1);

      expect(companyUserRepository.findOne).toHaveBeenCalledWith({
        where: {
          user_id: 1,
          company_id: 1,
          role: CompanyUserRole.ADMIN,
        },
      });
      expect(result).toBe(true);
    });

    it('should return false if user is not admin', async () => {
      companyUserRepository.findOne.mockResolvedValue(null);

      const result = await service.isUserAdminOfCompany(2, 1);

      expect(result).toBe(false);
    });
  });

  describe('getUserRoleInCompany', () => {
    it('should return user role in company', async () => {
      companyUserRepository.findOne.mockResolvedValue(mockMemberCompanyUser);

      const result = await service.getUserRoleInCompany(2, 1);

      expect(companyUserRepository.findOne).toHaveBeenCalledWith({
        where: {
          user_id: 2,
          company_id: 1,
        },
      });
      expect(result).toBe(CompanyUserRole.MEMBER);
    });

    it('should return null if user not in company', async () => {
      companyUserRepository.findOne.mockResolvedValue(null);

      const result = await service.getUserRoleInCompany(999, 1);

      expect(result).toBeNull();
    });
  });

  describe('getUsersByCompany', () => {
    it('should return all users in company with their roles', async () => {
      const companyUsers = [mockCompanyUser, mockMemberCompanyUser];
      companyUserRepository.find.mockResolvedValue(companyUsers);

      const result = await service.getUsersByCompany(1);

      expect(companyUserRepository.find).toHaveBeenCalledWith({
        where: {
          company_id: 1,
        },
        relations: ['user', 'user.profile'],
      });
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe(1);
      expect(result[0].role).toBe(CompanyUserRole.ADMIN);
      expect(result[1].id).toBe(2);
      expect(result[1].role).toBe(CompanyUserRole.MEMBER);
    });

    it('should include account status in response', async () => {
      const companyUsers = [mockCompanyUser];
      companyUserRepository.find.mockResolvedValue(companyUsers);

      const result = await service.getUsersByCompany(1);

      expect(result[0].accountStatus).toBe('active');
    });

    it('should include isBlocked status in response', async () => {
      const blockedCompanyUser = {
        ...mockMemberCompanyUser,
        is_blocked: true,
      };
      companyUserRepository.find.mockResolvedValue([blockedCompanyUser]);

      const result = await service.getUsersByCompany(1);

      expect(result[0].isBlocked).toBe(true);
    });
  });

  describe('blockUserAccess', () => {
    const companyId = 1;
    const userId = 2;
    const requestingUserId = 1;

    it('should block user access successfully', async () => {
      // Mock: requesting user is admin (first call for isUserAdminOfCompany check)
      companyUserRepository.findOne
        .mockResolvedValueOnce(mockCompanyUser) // isUserAdminOfCompany check
        .mockResolvedValueOnce(mockMemberCompanyUser); // get company-user to block

      companyUserRepository.save.mockResolvedValue({
        ...mockMemberCompanyUser,
        is_blocked: true,
      });

      const result = await service.blockUserAccess(companyId, userId, requestingUserId);

      expect(companyUserRepository.findOne).toHaveBeenCalledWith({
        where: {
          user_id: requestingUserId,
          company_id: companyId,
          role: CompanyUserRole.ADMIN,
        },
      });
      expect(companyUserRepository.save).toHaveBeenCalled();
      expect(result.success).toBe(true);
    });

    it('should throw ForbiddenException if requesting user is not admin', async () => {
      companyUserRepository.findOne.mockResolvedValue(null); // Not admin

      await expect(
        service.blockUserAccess(companyId, userId, requestingUserId),
      ).rejects.toThrow(ForbiddenException);
      expect(companyUserRepository.save).not.toHaveBeenCalled();
    });

    it('should throw ForbiddenException if trying to block an admin', async () => {
      companyUserRepository.findOne
        .mockResolvedValueOnce(mockCompanyUser) // isUserAdminOfCompany check
        .mockResolvedValueOnce(mockCompanyUser); // trying to block admin

      await expect(
        service.blockUserAccess(companyId, 1, requestingUserId),
      ).rejects.toThrow(ForbiddenException);
      expect(companyUserRepository.save).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException if user not found in company', async () => {
      companyUserRepository.findOne
        .mockResolvedValueOnce(mockCompanyUser) // isUserAdminOfCompany check
        .mockResolvedValueOnce(null); // user not in company

      await expect(
        service.blockUserAccess(companyId, 999, requestingUserId),
      ).rejects.toThrow(NotFoundException);
      expect(companyUserRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('unblockUserAccess', () => {
    const companyId = 1;
    const userId = 2;
    const requestingUserId = 1;

    it('should unblock user access successfully', async () => {
      const blockedCompanyUser = {
        ...mockMemberCompanyUser,
        is_blocked: true,
      };

      companyUserRepository.findOne
        .mockResolvedValueOnce(mockCompanyUser) // isUserAdminOfCompany check
        .mockResolvedValueOnce(blockedCompanyUser); // get company-user to unblock

      companyUserRepository.save.mockResolvedValue({
        ...blockedCompanyUser,
        is_blocked: false,
      });

      const result = await service.unblockUserAccess(companyId, userId, requestingUserId);

      expect(companyUserRepository.save).toHaveBeenCalled();
      expect(result.success).toBe(true);
    });

    it('should throw ForbiddenException if requesting user is not admin', async () => {
      companyUserRepository.findOne.mockResolvedValue(null);

      await expect(
        service.unblockUserAccess(companyId, userId, requestingUserId),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException if user not found in company', async () => {
      companyUserRepository.findOne
        .mockResolvedValueOnce(mockCompanyUser)
        .mockResolvedValueOnce(null);

      await expect(
        service.unblockUserAccess(companyId, 999, requestingUserId),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('createCompanyUser', () => {
    const companyId = 1;
    const requestingUserId = 1;
    const createCompanyUserDto: CreateCompanyUserDto = {
      email: 'newuser@example.com',
      role: CompanyUserRole.MEMBER,
    };

    beforeEach(() => {
      // Mock isUserAdminOfCompany to return true by default
      jest.spyOn(service, 'isUserAdminOfCompany').mockResolvedValue(true);
    });

    it('should create company user for existing user and send invitation email', async () => {
      // Mock: company exists
      companyRepository.findOne.mockResolvedValue(mockCompany);
      // Mock: requesting user exists with profile
      mockUsersService.findByIdWithProfile.mockResolvedValue(mockUser);
      // Mock: user already exists with the email from DTO
      const existingUser = {
        ...mockMemberUser,
        email: createCompanyUserDto.email,
      };
      mockUsersService.findOne.mockResolvedValue(existingUser);
      // Mock: user not already in company
      companyUserRepository.findOne.mockResolvedValue(null);
      // Mock: create company-user
      const newCompanyUser = {
        ...mockMemberCompanyUser,
        id: 3,
        user_id: existingUser.id,
        role: CompanyUserRole.MEMBER,
        created_at: new Date(),
        user: existingUser,
      };
      companyUserRepository.create.mockReturnValue(newCompanyUser);
      companyUserRepository.save.mockResolvedValue(newCompanyUser);
      // Mock: send email
      mockMailService.sendInvitationEmail.mockResolvedValue(undefined);

      const result = await service.createCompanyUser(
        companyId,
        createCompanyUserDto,
        requestingUserId,
      );

      expect(companyRepository.findOne).toHaveBeenCalledWith({ where: { id: companyId } });
      expect(mockUsersService.findOne).toHaveBeenCalledWith(createCompanyUserDto.email);
      expect(companyUserRepository.create).toHaveBeenCalled();
      expect(companyUserRepository.save).toHaveBeenCalled();
      expect(mockMailService.sendInvitationEmail).toHaveBeenCalled();
      expect(result.email).toBe(createCompanyUserDto.email);
      expect(result.role).toBe(CompanyUserRole.MEMBER);
      expect(result.isBlocked).toBe(false);
    });

    it('should create pending user if email does not exist and send activation email', async () => {
      companyRepository.findOne.mockResolvedValue(mockCompany);
      mockUsersService.findByIdWithProfile.mockResolvedValue(mockUser);
      mockUsersService.findOne.mockResolvedValue(undefined); // User doesn't exist
      // Mock: createPendingUser returns user with the email from DTO
      const newPendingUser = {
        ...mockPendingUser,
        email: createCompanyUserDto.email,
      };
      mockUsersService.createPendingUser.mockResolvedValue(newPendingUser);

      const newCompanyUser = {
        ...mockCompanyUser,
        id: 4,
        user_id: newPendingUser.id,
        role: CompanyUserRole.MEMBER,
        created_at: new Date(),
      };
      companyUserRepository.create.mockReturnValue(newCompanyUser);
      companyUserRepository.save.mockResolvedValue(newCompanyUser);
      mockMailService.sendActivationEmail.mockResolvedValue(undefined);

      const result = await service.createCompanyUser(
        companyId,
        createCompanyUserDto,
        requestingUserId,
      );

      expect(mockUsersService.createPendingUser).toHaveBeenCalledWith(
        createCompanyUserDto.email,
        expect.any(String),
        expect.any(Date),
      );
      expect(mockMailService.sendActivationEmail).toHaveBeenCalled();
      expect(result.email).toBe(createCompanyUserDto.email);
      expect(result.firstName).toBeNull();
      expect(result.lastName).toBeNull();
    });

    it('should throw ForbiddenException if requesting user is not admin', async () => {
      jest.spyOn(service, 'isUserAdminOfCompany').mockResolvedValue(false);

      await expect(
        service.createCompanyUser(companyId, createCompanyUserDto, requestingUserId),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException if company does not exist', async () => {
      companyRepository.findOne.mockResolvedValue(null);

      await expect(
        service.createCompanyUser(companyId, createCompanyUserDto, requestingUserId),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if user already in company', async () => {
      companyRepository.findOne.mockResolvedValue(mockCompany);
      mockUsersService.findByIdWithProfile.mockResolvedValue(mockUser);
      mockUsersService.findOne.mockResolvedValue(mockMemberUser);
      companyUserRepository.findOne.mockResolvedValue(mockMemberCompanyUser); // Already exists

      await expect(
        service.createCompanyUser(companyId, createCompanyUserDto, requestingUserId),
      ).rejects.toThrow(BadRequestException);
    });

    it('should support different roles (admin, member, viewer)', async () => {
      const roles = [CompanyUserRole.ADMIN, CompanyUserRole.MEMBER, CompanyUserRole.VIEWER];

      for (const role of roles) {
        companyRepository.findOne.mockResolvedValue(mockCompany);
        mockUsersService.findByIdWithProfile.mockResolvedValue(mockUser);
        mockUsersService.findOne.mockResolvedValue(mockMemberUser);
        companyUserRepository.findOne.mockResolvedValue(null);

        const dto: CreateCompanyUserDto = {
          email: `user-${role}@example.com`,
          role,
        };

        const newCompanyUser = {
          ...mockMemberCompanyUser,
          role,
        };
        companyUserRepository.create.mockReturnValue(newCompanyUser);
        companyUserRepository.save.mockResolvedValue(newCompanyUser);
        mockMailService.sendInvitationEmail.mockResolvedValue(undefined);

        const result = await service.createCompanyUser(companyId, dto, requestingUserId);

        expect(result.role).toBe(role);
      }
    });
  });

  describe('resendActivationEmail', () => {
    const companyId = 1;
    const userId = 3;
    const requestingUserId = 1;

    it('should resend activation email successfully', async () => {
      jest.spyOn(service, 'isUserAdminOfCompany').mockResolvedValue(true);
      userRepository.findOne.mockResolvedValue(mockPendingUser);
      companyUserRepository.findOne.mockResolvedValue({
        ...mockCompanyUser,
        user_id: 3,
        role: CompanyUserRole.MEMBER,
      });
      companyRepository.findOne.mockResolvedValue(mockCompany);
      userRepository.save.mockResolvedValue(mockPendingUser);
      mockMailService.sendActivationEmail.mockResolvedValue(undefined);

      const result = await service.resendActivationEmail(companyId, userId, requestingUserId);

      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { id: userId },
        relations: ['profile'],
      });
      expect(userRepository.save).toHaveBeenCalled();
      expect(mockMailService.sendActivationEmail).toHaveBeenCalled();
      expect(result.message).toBe('Email d\'activation renvoyé avec succès');
    });

    it('should throw ForbiddenException if requesting user is not admin', async () => {
      jest.spyOn(service, 'isUserAdminOfCompany').mockResolvedValue(false);

      await expect(
        service.resendActivationEmail(companyId, userId, requestingUserId),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException if user not found', async () => {
      jest.spyOn(service, 'isUserAdminOfCompany').mockResolvedValue(true);
      userRepository.findOne.mockResolvedValue(null);

      await expect(
        service.resendActivationEmail(companyId, userId, requestingUserId),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if user already activated', async () => {
      jest.spyOn(service, 'isUserAdminOfCompany').mockResolvedValue(true);
      userRepository.findOne.mockResolvedValue(mockUser); // Active user

      await expect(
        service.resendActivationEmail(companyId, userId, requestingUserId),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException if user not in company', async () => {
      jest.spyOn(service, 'isUserAdminOfCompany').mockResolvedValue(true);
      userRepository.findOne.mockResolvedValue(mockPendingUser);
      companyUserRepository.findOne.mockResolvedValue(null);

      await expect(
        service.resendActivationEmail(companyId, userId, requestingUserId),
      ).rejects.toThrow(NotFoundException);
    });

    it('should generate new token with 48h expiry', async () => {
      jest.spyOn(service, 'isUserAdminOfCompany').mockResolvedValue(true);
      userRepository.findOne.mockResolvedValue(mockPendingUser);
      companyUserRepository.findOne.mockResolvedValue({
        ...mockCompanyUser,
        user_id: 3,
      });
      companyRepository.findOne.mockResolvedValue(mockCompany);
      const saveSpy = jest.fn().mockResolvedValue(mockPendingUser);
      userRepository.save = saveSpy;
      mockMailService.sendActivationEmail.mockResolvedValue(undefined);

      await service.resendActivationEmail(companyId, userId, requestingUserId);

      expect(saveSpy).toHaveBeenCalled();
      const savedUser = saveSpy.mock.calls[0][0];
      expect(savedUser.activation_token).toBeDefined();
      expect(savedUser.token_expiry).toBeInstanceOf(Date);
      const expiryDate = new Date(savedUser.token_expiry);
      const now = new Date();
      const hoursUntilExpiry = (expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60);
      expect(hoursUntilExpiry).toBeCloseTo(48, 1);
    });
  });
});

