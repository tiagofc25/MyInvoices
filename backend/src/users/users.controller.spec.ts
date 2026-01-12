import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { NotFoundException } from '@nestjs/common';
import { UserWithProfileDto } from './dto/user-with-profile.dto';
import { User } from './users.entity';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

const mockUsersService = {
  findByIdWithProfile: jest.fn(),
};

const mockJwtService = {
  verify: jest.fn(),
  sign: jest.fn(),
};

const mockConfigService = {
  get: jest.fn().mockReturnValue('test-secret'),
};

describe('UsersController', () => {
  let controller: UsersController;
  let service: typeof mockUsersService;

  const mockUser: User = {
    id: 1,
    email: 'test@example.com',
    password: 'hashedPassword123',
    is_active: true,
    userrole_id: 1,
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-01'),
    company_users: [],
    userrole: null,
    profile: {
      id: 1,
      user_id: 1,
      first_name: 'John',
      last_name: 'Doe',
      phone: '0612345678',
      company_role: 'Developer',
      hire_date: new Date('2024-01-01'),
      profile_picture: 'https://example.com/picture.jpg',
      professional_email: 'john.doe@company.com',
      created_at: new Date('2024-01-01'),
      updated_at: new Date('2024-01-01'),
      user: null,
    },
    attachments: [],
  };

  const expectedUserDto: UserWithProfileDto = {
    id: 1,
    email: 'test@example.com',
    is_active: true,
    userrole_id: 1,
    profile: {
      first_name: 'John',
      last_name: 'Doe',
      phone: '0612345678',
      company_role: 'Developer',
      hire_date: new Date('2024-01-01'),
      profile_picture: 'https://example.com/picture.jpg',
      professional_email: 'john.doe@company.com',
    },
    created_at: new Date('2024-01-01'),
    updated_at: new Date('2024-01-01'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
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

    controller = module.get<UsersController>(UsersController);
    service = mockUsersService;

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getUserById', () => {
    it('should return a user with profile by id', async () => {
      service.findByIdWithProfile.mockResolvedValue(mockUser);

      const result = await controller.getUserById(1);

      expect(service.findByIdWithProfile).toHaveBeenCalledWith(1);
      expect(service.findByIdWithProfile).toHaveBeenCalledTimes(1);
      expect(result).toEqual(expectedUserDto);
      expect(result.id).toBe(1);
      expect(result.email).toBe('test@example.com');
    });

    it('should not return the password in the response', async () => {
      service.findByIdWithProfile.mockResolvedValue(mockUser);

      const result = await controller.getUserById(1);

      expect(result).not.toHaveProperty('password');
      expect(mockUser.password).toBe('hashedPassword123'); // Le mot de passe existe dans mockUser
      expect((result as any).password).toBeUndefined(); // Mais pas dans le résultat
    });

    it('should return user with profile information', async () => {
      service.findByIdWithProfile.mockResolvedValue(mockUser);

      const result = await controller.getUserById(1);

      expect(result.profile).toBeDefined();
      expect(result.profile.first_name).toBe('John');
      expect(result.profile.last_name).toBe('Doe');
      expect(result.profile.phone).toBe('0612345678');
      expect(result.profile.company_role).toBe('Developer');
      expect(result.profile.hire_date).toEqual(new Date('2024-01-01'));
      expect(result.profile.profile_picture).toBe('https://example.com/picture.jpg');
      expect(result.profile.professional_email).toBe('john.doe@company.com');
    });

    it('should return user with null profile if profile does not exist', async () => {
      const userWithoutProfile: User = {
        ...mockUser,
        profile: null,
      };
      service.findByIdWithProfile.mockResolvedValue(userWithoutProfile);

      const result = await controller.getUserById(1);

      expect(result.profile).toBeNull();
      expect(result.id).toBe(1);
      expect(result.email).toBe('test@example.com');
    });

    it('should throw NotFoundException if user not found', async () => {
      service.findByIdWithProfile.mockResolvedValue(null);

      await expect(controller.getUserById(999)).rejects.toThrow(NotFoundException);
      await expect(controller.getUserById(999)).rejects.toThrow(
        "Utilisateur avec l'ID 999 non trouvé",
      );
      expect(service.findByIdWithProfile).toHaveBeenCalledWith(999);
    });

    it('should throw NotFoundException with correct message', async () => {
      service.findByIdWithProfile.mockResolvedValue(null);

      try {
        await controller.getUserById(42);
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
        expect(error.message).toBe("Utilisateur avec l'ID 42 non trouvé");
      }
    });

    it('should include all user fields except password', async () => {
      service.findByIdWithProfile.mockResolvedValue(mockUser);

      const result = await controller.getUserById(1);

      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('email');
      expect(result).toHaveProperty('is_active');
      expect(result).toHaveProperty('userrole_id');
      expect(result).toHaveProperty('profile');
      expect(result).toHaveProperty('created_at');
      expect(result).toHaveProperty('updated_at');
      expect(result).not.toHaveProperty('password');
    });

    it('should handle ParseIntPipe correctly', async () => {
      service.findByIdWithProfile.mockResolvedValue(mockUser);

      // Le ParseIntPipe convertit automatiquement le string en number
      const result = await controller.getUserById(1);

      expect(service.findByIdWithProfile).toHaveBeenCalledWith(1);
      expect(result).toBeDefined();
    });

    it('should return correct date types', async () => {
      service.findByIdWithProfile.mockResolvedValue(mockUser);

      const result = await controller.getUserById(1);

      expect(result.created_at).toBeInstanceOf(Date);
      expect(result.updated_at).toBeInstanceOf(Date);
      expect(result.profile.hire_date).toBeInstanceOf(Date);
    });

    it('should handle user with undefined profile fields', async () => {
      const userWithPartialProfile: User = {
        ...mockUser,
        profile: {
          id: 1,
          user_id: 1,
          first_name: 'John',
          last_name: null,
          phone: null,
          company_role: null,
          hire_date: null,
          profile_picture: null,
          professional_email: null,
          created_at: new Date('2024-01-01'),
          updated_at: new Date('2024-01-01'),
          user: null,
        },
      };
      service.findByIdWithProfile.mockResolvedValue(userWithPartialProfile);

      const result = await controller.getUserById(1);

      expect(result.profile).toBeDefined();
      expect(result.profile.first_name).toBe('John');
      expect(result.profile.last_name).toBeNull();
      expect(result.profile.phone).toBeNull();
      expect(result.profile.company_role).toBeNull();
    });

    it('should call service with the exact id provided', async () => {
      service.findByIdWithProfile.mockResolvedValue(mockUser);

      await controller.getUserById(123);

      expect(service.findByIdWithProfile).toHaveBeenCalledWith(123);
      expect(service.findByIdWithProfile).not.toHaveBeenCalledWith('123');
    });

    it('should return userrole_id correctly', async () => {
      service.findByIdWithProfile.mockResolvedValue(mockUser);

      const result = await controller.getUserById(1);

      expect(result.userrole_id).toBe(1);
      expect(typeof result.userrole_id).toBe('number');
    });

    it('should return is_active status correctly', async () => {
      service.findByIdWithProfile.mockResolvedValue(mockUser);

      const result = await controller.getUserById(1);

      expect(result.is_active).toBe(true);
      expect(typeof result.is_active).toBe('boolean');
    });

    it('should handle inactive user', async () => {
      const inactiveUser: User = {
        ...mockUser,
        is_active: false,
      };
      service.findByIdWithProfile.mockResolvedValue(inactiveUser);

      const result = await controller.getUserById(1);

      expect(result.is_active).toBe(false);
    });
  });
});

