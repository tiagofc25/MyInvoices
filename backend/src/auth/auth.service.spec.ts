import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { BadRequestException } from '@nestjs/common';
import { User } from '../users/users.entity';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;
  let configService: ConfigService;

  const mockUsersService = {
    create: jest.fn(),
    findById: jest.fn(),
    findOne: jest.fn(),
    findByActivationToken: jest.fn(),
    activateUser: jest.fn(),
    createProfileForUser: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      if (key === 'JWT_SECRET') return 'test-secret';
      if (key === 'JWT_REFRESH_SECRET') return 'test-refresh-secret';
      return undefined;
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: mockUsersService,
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

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
    configService = module.get<ConfigService>(ConfigService);

    jest.clearAllMocks();
  });

  it('Should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('signUp', () => {
    it('Should return a new User', async () => {
      const fakeUser = {
        id: 1,
        company_id: 1,
        email: 'test@gmail.com',
        is_active: true,
        userrole_id: null,
        created_at: new Date(),
        updated_at: new Date(),
      } as User;

      (mockUsersService.findOne as jest.Mock).mockResolvedValue(undefined);
      (mockUsersService.create as jest.Mock).mockResolvedValue(fakeUser);

      const result = await service.signUp({
        email: 'test@gmail.com',
        password: 'Test1234!',
      });

      expect(result).toEqual(fakeUser);
      expect(mockUsersService.create).toHaveBeenCalledTimes(1);
    });

    it('Should throw BadRequestException if user already exists', async () => {
      const existingUser = {
        id: 1,
        email: 'test@gmail.com',
      } as User;

      (mockUsersService.findOne as jest.Mock).mockResolvedValue(existingUser);

      await expect(
        service.signUp({
          email: 'test@gmail.com',
          password: 'Test1234!',
        }),
      ).rejects.toThrow('User already exists');
    });
  });

  describe('activateAccount', () => {
    const activateAccountDto = {
      token: 'valid-token-123',
      password: 'NewPassword123!',
    };

    const mockPendingUser: User = {
      id: 1,
      email: 'pending@example.com',
      password: null,
      account_status: 'pending',
      activation_token: 'valid-token-123',
      token_expiry: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48h from now
      is_active: false,
    } as User;

    const mockActivatedUser: User = {
      ...mockPendingUser,
      password: 'hashedPassword123',
      account_status: 'active',
      activation_token: null,
      token_expiry: null,
      is_active: true,
    } as User;

    it('should activate an account successfully', async () => {
      mockUsersService.findByActivationToken.mockResolvedValue(mockPendingUser);
      mockUsersService.activateUser.mockResolvedValue(undefined);
      mockUsersService.createProfileForUser.mockResolvedValue({ id: 1 });
      mockUsersService.findById.mockResolvedValue(mockActivatedUser);
      mockJwtService.sign.mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');

      const result = await service.activateAccount(activateAccountDto);

      expect(mockUsersService.findByActivationToken).toHaveBeenCalledWith('valid-token-123');
      expect(mockUsersService.activateUser).toHaveBeenCalledWith(1, expect.any(String));
      expect(mockUsersService.createProfileForUser).toHaveBeenCalledWith(1);
      expect(result.access_token).toBeDefined();
      expect(result.refresh_token).toBeDefined();
    });

    it('should throw BadRequestException if token is invalid', async () => {
      mockUsersService.findByActivationToken.mockResolvedValue(undefined);

      await expect(service.activateAccount(activateAccountDto)).rejects.toThrow(
        BadRequestException,
      );
      expect(mockUsersService.findByActivationToken).toHaveBeenCalledWith('valid-token-123');
      expect(mockUsersService.activateUser).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException if token is expired', async () => {
      const expiredUser = {
        ...mockPendingUser,
        token_expiry: new Date(Date.now() - 1000), // Expired
      };

      mockUsersService.findByActivationToken.mockResolvedValue(expiredUser);

      await expect(service.activateAccount(activateAccountDto)).rejects.toThrow(
        BadRequestException,
      );
      expect(mockUsersService.activateUser).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException if account is already active', async () => {
      const activeUser = {
        ...mockPendingUser,
        account_status: 'active',
      };

      mockUsersService.findByActivationToken.mockResolvedValue(activeUser);

      await expect(service.activateAccount(activateAccountDto)).rejects.toThrow(
        BadRequestException,
      );
      expect(mockUsersService.activateUser).not.toHaveBeenCalled();
    });

    it('should hash the password before activating', async () => {
      mockUsersService.findByActivationToken.mockResolvedValue(mockPendingUser);
      mockUsersService.activateUser.mockResolvedValue(undefined);
      mockUsersService.createProfileForUser.mockResolvedValue({ id: 1 });
      mockUsersService.findById.mockResolvedValue(mockActivatedUser);
      mockJwtService.sign.mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');

      await service.activateAccount(activateAccountDto);

      // Vérifier que activateUser est appelé avec un mot de passe hashé (différent du mot de passe en clair)
      expect(mockUsersService.activateUser).toHaveBeenCalledWith(1, expect.any(String));
      const hashedPassword = (mockUsersService.activateUser as jest.Mock).mock.calls[0][1];
      expect(hashedPassword).not.toBe('NewPassword123!'); // Le mot de passe hashé doit être différent
      expect(hashedPassword).toBeTruthy(); // Le mot de passe hashé doit exister
    });
  });

  describe('verifyActivationToken', () => {
    const verifyTokenDto = {
      token: 'valid-token-123',
    };

    const mockPendingUser: User = {
      id: 1,
      email: 'pending@example.com',
      account_status: 'pending',
      activation_token: 'valid-token-123',
      token_expiry: new Date(Date.now() + 48 * 60 * 60 * 1000), // 48h from now
    } as User;

    it('should verify a valid token', async () => {
      mockUsersService.findByActivationToken.mockResolvedValue(mockPendingUser);

      const result = await service.verifyActivationToken(verifyTokenDto);

      expect(mockUsersService.findByActivationToken).toHaveBeenCalledWith('valid-token-123');
      expect(result.valid).toBe(true);
      expect(result.message).toBe('Token valide');
    });

    it('should throw BadRequestException if token is invalid', async () => {
      mockUsersService.findByActivationToken.mockResolvedValue(undefined);

      await expect(service.verifyActivationToken(verifyTokenDto)).rejects.toThrow(
        BadRequestException,
      );
      expect(mockUsersService.findByActivationToken).toHaveBeenCalledWith('valid-token-123');
    });

    it('should throw BadRequestException if token is expired', async () => {
      const expiredUser = {
        ...mockPendingUser,
        token_expiry: new Date(Date.now() - 1000), // Expired
      };

      mockUsersService.findByActivationToken.mockResolvedValue(expiredUser);

      await expect(service.verifyActivationToken(verifyTokenDto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException if account is already active', async () => {
      const activeUser = {
        ...mockPendingUser,
        account_status: 'active',
      };

      mockUsersService.findByActivationToken.mockResolvedValue(activeUser);

      await expect(service.verifyActivationToken(verifyTokenDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
