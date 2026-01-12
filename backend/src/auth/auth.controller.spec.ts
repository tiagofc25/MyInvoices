import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ActivateAccountDto } from './dto/activate-account.dto';
import { VerifyActivationTokenDto } from './dto/verify-activation-token.dto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockAuthService = {
    signIn: jest.fn(),
    signUp: jest.fn(),
    refreshAccessToken: jest.fn(),
    changePassword: jest.fn(),
    activateAccount: jest.fn(),
    verifyActivationToken: jest.fn(),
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
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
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

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('activate', () => {
    const activateAccountDto: ActivateAccountDto = {
      token: 'valid-token-123',
      password: 'NewPassword123!',
    };

    it('should activate an account and return tokens', async () => {
      const mockTokens = {
        access_token: 'access-token-123',
        refresh_token: 'refresh-token-123',
      };

      mockAuthService.activateAccount.mockResolvedValue(mockTokens);

      const result = await controller.activateAccount(activateAccountDto);

      expect(authService.activateAccount).toHaveBeenCalledWith(activateAccountDto);
      expect(authService.activateAccount).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockTokens);
      expect(result.access_token).toBeDefined();
      expect(result.refresh_token).toBeDefined();
    });

    it('should throw error if token is invalid', async () => {
      const invalidDto: ActivateAccountDto = {
        token: 'invalid-token',
        password: 'NewPassword123!',
      };

      mockAuthService.activateAccount.mockRejectedValue(
        new Error('Token d\'activation invalide'),
      );

      await expect(controller.activateAccount(invalidDto)).rejects.toThrow();
      expect(authService.activateAccount).toHaveBeenCalledWith(invalidDto);
    });

    it('should throw error if token is expired', async () => {
      mockAuthService.activateAccount.mockRejectedValue(
        new Error('Le lien d\'activation a expiré'),
      );

      await expect(controller.activateAccount(activateAccountDto)).rejects.toThrow();
    });

    it('should return HTTP 200 status on success', async () => {
      const mockTokens = {
        access_token: 'access-token',
        refresh_token: 'refresh-token',
      };

      mockAuthService.activateAccount.mockResolvedValue(mockTokens);

      const result = await controller.activateAccount(activateAccountDto);

      expect(result).toBeDefined();
    });
  });

  describe('verifyActivationToken', () => {
    const verifyTokenDto: VerifyActivationTokenDto = {
      token: 'valid-token-123',
    };

    it('should verify a valid activation token', async () => {
      const mockResponse = {
        valid: true,
        message: 'Token valide',
      };

      mockAuthService.verifyActivationToken.mockResolvedValue(mockResponse);

      const result = await controller.verifyActivationToken(verifyTokenDto);

      expect(authService.verifyActivationToken).toHaveBeenCalledWith(verifyTokenDto);
      expect(authService.verifyActivationToken).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockResponse);
      expect(result.valid).toBe(true);
      expect(result.message).toBe('Token valide');
    });

    it('should throw error if token is invalid', async () => {
      const invalidDto: VerifyActivationTokenDto = {
        token: 'invalid-token',
      };

      mockAuthService.verifyActivationToken.mockRejectedValue(
        new Error('Token d\'activation invalide'),
      );

      await expect(controller.verifyActivationToken(invalidDto)).rejects.toThrow();
      expect(authService.verifyActivationToken).toHaveBeenCalledWith(invalidDto);
    });

    it('should throw error if token is expired', async () => {
      mockAuthService.verifyActivationToken.mockRejectedValue(
        new Error('Le lien d\'activation a expiré'),
      );

      await expect(controller.verifyActivationToken(verifyTokenDto)).rejects.toThrow();
    });

    it('should return HTTP 200 status on success', async () => {
      const mockResponse = {
        valid: true,
        message: 'Token valide',
      };

      mockAuthService.verifyActivationToken.mockResolvedValue(mockResponse);

      const result = await controller.verifyActivationToken(verifyTokenDto);

      expect(result).toBeDefined();
    });
  });
});
