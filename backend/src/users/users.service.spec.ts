import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from './users.service';
import { User } from './users.entity';
import { Profile } from 'src/profile/entities/profile.entity';
import { SignUpDto } from 'src/auth/dto/signup.dto';

type MockRepository<T> = {
  findOne: jest.Mock;
  create: jest.Mock;
  save: jest.Mock;
  update: jest.Mock;
};

const createMockRepository = <T>(): MockRepository<T> => ({
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
});

describe('UsersService', () => {
  let service: UsersService;
  let usersRepository: MockRepository<User>;
  let profileRepository: MockRepository<Profile>;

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
    profile: null,
    attachments: [],
  };

  const mockProfile: Profile = {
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
    user: mockUser,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useFactory: createMockRepository,
        },
        {
          provide: getRepositoryToken(Profile),
          useFactory: createMockRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    usersRepository = module.get(getRepositoryToken(User));
    profileRepository = module.get(getRepositoryToken(Profile));

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findOne', () => {
    it('should return a user by email', async () => {
      usersRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.findOne('test@example.com');

      expect(usersRepository.findOne).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(result).toEqual(mockUser);
      expect(result.email).toBe('test@example.com');
    });

    it('should return undefined if user not found', async () => {
      usersRepository.findOne.mockResolvedValue(null);

      const result = await service.findOne('notfound@example.com');

      expect(usersRepository.findOne).toHaveBeenCalledWith({
        where: { email: 'notfound@example.com' },
      });
      expect(result).toBeUndefined();
    });

    it('should return undefined for null result from repository', async () => {
      usersRepository.findOne.mockResolvedValue(null);

      const result = await service.findOne('null@example.com');

      expect(result).toBeUndefined();
    });
  });

  describe('findById', () => {
    it('should return a user by id', async () => {
      usersRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.findById(1);

      expect(usersRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(result).toEqual(mockUser);
      expect(result.id).toBe(1);
    });

    it('should return undefined if user not found', async () => {
      usersRepository.findOne.mockResolvedValue(null);

      const result = await service.findById(999);

      expect(usersRepository.findOne).toHaveBeenCalledWith({
        where: { id: 999 },
      });
      expect(result).toBeUndefined();
    });

    it('should handle null value from repository', async () => {
      usersRepository.findOne.mockResolvedValue(null);

      const result = await service.findById(123);

      expect(result).toBeUndefined();
    });
  });

  describe('findByIdWithProfile', () => {
    it('should return a user with profile by id', async () => {
      const userWithProfile = { ...mockUser, profile: mockProfile };
      usersRepository.findOne.mockResolvedValue(userWithProfile);

      const result = await service.findByIdWithProfile(1);

      expect(usersRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['profile'],
      });
      expect(result).toEqual(userWithProfile);
      expect(result.profile).toBeDefined();
      expect(result.profile.first_name).toBe('John');
    });

    it('should return user without profile if profile is null', async () => {
      usersRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.findByIdWithProfile(1);

      expect(result).toEqual(mockUser);
      expect(result.profile).toBeNull();
    });

    it('should return undefined if user not found', async () => {
      usersRepository.findOne.mockResolvedValue(null);

      const result = await service.findByIdWithProfile(999);

      expect(usersRepository.findOne).toHaveBeenCalledWith({
        where: { id: 999 },
        relations: ['profile'],
      });
      expect(result).toBeUndefined();
    });

    it('should include relations parameter in query', async () => {
      usersRepository.findOne.mockResolvedValue(mockUser);

      await service.findByIdWithProfile(1);

      expect(usersRepository.findOne).toHaveBeenCalledWith(
        expect.objectContaining({
          relations: ['profile'],
        }),
      );
    });
  });

  describe('create', () => {
    const signUpDto: SignUpDto = {
      email: 'newuser@example.com',
      password: 'SecurePass123!',
    };

    it('should create a new user with success', async () => {
      const newUser = { ...mockUser, email: signUpDto.email };
      const newProfile = { ...mockProfile, user_id: newUser.id };

      usersRepository.create.mockReturnValue(newUser);
      usersRepository.save.mockResolvedValue(newUser);
      profileRepository.create.mockReturnValue(newProfile);
      profileRepository.save.mockResolvedValue(newProfile);

      const result = await service.create(signUpDto);

      expect(usersRepository.create).toHaveBeenCalledWith(signUpDto);
      expect(usersRepository.save).toHaveBeenCalledWith(newUser);
      expect(profileRepository.create).toHaveBeenCalledWith({
        user_id: newUser.id,
      });
      expect(profileRepository.save).toHaveBeenCalledWith(newProfile);
      expect(result).toEqual(newUser);
      expect(result.email).toBe(signUpDto.email);
    });

    it('should create a profile associated with the new user', async () => {
      const newUser = { ...mockUser, id: 42, email: signUpDto.email };

      usersRepository.create.mockReturnValue(newUser);
      usersRepository.save.mockResolvedValue(newUser);
      profileRepository.create.mockReturnValue(mockProfile);
      profileRepository.save.mockResolvedValue(mockProfile);

      await service.create(signUpDto);

      expect(profileRepository.create).toHaveBeenCalledWith({
        user_id: 42,
      });
      expect(profileRepository.save).toHaveBeenCalled();
    });

    it('should return the saved user', async () => {
      usersRepository.create.mockReturnValue(mockUser);
      usersRepository.save.mockResolvedValue(mockUser);
      profileRepository.create.mockReturnValue(mockProfile);
      profileRepository.save.mockResolvedValue(mockProfile);

      const result = await service.create(signUpDto);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.email).toBe(mockUser.email);
    });

    it('should handle user creation with company_id', async () => {
      const signUpDtoWithCompany: SignUpDto = {
        ...signUpDto,
        company_id: 5,
      };

      usersRepository.create.mockReturnValue(mockUser);
      usersRepository.save.mockResolvedValue(mockUser);
      profileRepository.create.mockReturnValue(mockProfile);
      profileRepository.save.mockResolvedValue(mockProfile);

      const result = await service.create(signUpDtoWithCompany);

      expect(usersRepository.create).toHaveBeenCalledWith(signUpDtoWithCompany);
      expect(result).toBeDefined();
    });
  });

  describe('updatePassword', () => {
    it('should update user password', async () => {
      const userId = 1;
      const newHashedPassword = 'newHashedPassword123';

      usersRepository.update.mockResolvedValue({ affected: 1, raw: {}, generatedMaps: [] });

      await service.updatePassword(userId, newHashedPassword);

      expect(usersRepository.update).toHaveBeenCalledWith(userId, {
        password: newHashedPassword,
      });
      expect(usersRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should call repository update with correct parameters', async () => {
      const userId = 42;
      const hashedPassword = 'hashedPass456';

      usersRepository.update.mockResolvedValue({ affected: 1, raw: {}, generatedMaps: [] });

      await service.updatePassword(userId, hashedPassword);

      expect(usersRepository.update).toHaveBeenCalledWith(42, {
        password: 'hashedPass456',
      });
    });

    it('should return void', async () => {
      usersRepository.update.mockResolvedValue({ affected: 1, raw: {}, generatedMaps: [] });

      const result = await service.updatePassword(1, 'newHash');

      expect(result).toBeUndefined();
    });

    it('should handle update when user does not exist', async () => {
      usersRepository.update.mockResolvedValue({ affected: 0, raw: {}, generatedMaps: [] });

      await service.updatePassword(999, 'someHash');

      expect(usersRepository.update).toHaveBeenCalledWith(999, {
        password: 'someHash',
      });
    });
  });

  describe('createPendingUser', () => {
    const email = 'pending@example.com';
    const activationToken = 'activation-token-123';
    const tokenExpiry = new Date(Date.now() + 48 * 60 * 60 * 1000); // 48h from now

    const mockPendingUser: User = {
      id: 4,
      email,
      password: null,
      account_status: 'pending',
      activation_token: activationToken,
      token_expiry: tokenExpiry,
      is_active: false,
      userrole_id: null,
      created_at: new Date(),
      updated_at: new Date(),
      company_users: [],
      userrole: null,
      profile: null,
      attachments: [],
    };

    it('should create a pending user with activation token', async () => {
      usersRepository.create.mockReturnValue(mockPendingUser);
      usersRepository.save.mockResolvedValue(mockPendingUser);

      const result = await service.createPendingUser(email, activationToken, tokenExpiry);

      expect(usersRepository.create).toHaveBeenCalledWith({
        email,
        password: null,
        account_status: 'pending',
        activation_token: activationToken,
        token_expiry: tokenExpiry,
        is_active: false,
      });
      expect(usersRepository.save).toHaveBeenCalledWith(mockPendingUser);
      expect(result).toEqual(mockPendingUser);
      expect(result.email).toBe(email);
      expect(result.password).toBeNull();
      expect(result.account_status).toBe('pending');
      expect(result.activation_token).toBe(activationToken);
      expect(result.token_expiry).toEqual(tokenExpiry);
      expect(result.is_active).toBe(false);
    });

    it('should save the user with correct properties', async () => {
      usersRepository.create.mockReturnValue(mockPendingUser);
      usersRepository.save.mockResolvedValue(mockPendingUser);

      await service.createPendingUser(email, activationToken, tokenExpiry);

      expect(usersRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email,
          password: null,
          account_status: 'pending',
          activation_token: activationToken,
          token_expiry: tokenExpiry,
          is_active: false,
        }),
      );
    });
  });

  describe('findByActivationToken', () => {
    const activationToken = 'activation-token-123';

    const mockPendingUser: User = {
      id: 1,
      email: 'pending@example.com',
      password: null,
      account_status: 'pending',
      activation_token: activationToken,
      token_expiry: new Date(Date.now() + 48 * 60 * 60 * 1000),
      is_active: false,
    } as User;

    it('should return user by activation token', async () => {
      usersRepository.findOne.mockResolvedValue(mockPendingUser);

      const result = await service.findByActivationToken(activationToken);

      expect(usersRepository.findOne).toHaveBeenCalledWith({
        where: { activation_token: activationToken },
      });
      expect(result).toEqual(mockPendingUser);
      expect(result.activation_token).toBe(activationToken);
    });

    it('should return undefined if token not found', async () => {
      usersRepository.findOne.mockResolvedValue(null);

      const result = await service.findByActivationToken('invalid-token');

      expect(usersRepository.findOne).toHaveBeenCalledWith({
        where: { activation_token: 'invalid-token' },
      });
      expect(result).toBeUndefined();
    });

    it('should return undefined for null result from repository', async () => {
      usersRepository.findOne.mockResolvedValue(null);

      const result = await service.findByActivationToken('non-existent-token');

      expect(result).toBeUndefined();
    });
  });

  describe('activateUser', () => {
    const userId = 1;
    const hashedPassword = 'hashedPassword123';

    it('should activate user and update password', async () => {
      usersRepository.update.mockResolvedValue({ affected: 1, raw: {}, generatedMaps: [] });

      await service.activateUser(userId, hashedPassword);

      expect(usersRepository.update).toHaveBeenCalledWith(userId, {
        password: hashedPassword,
        account_status: 'active',
        is_active: true,
        activation_token: null,
        token_expiry: null,
      });
      expect(usersRepository.update).toHaveBeenCalledTimes(1);
    });

    it('should clear activation token and expiry on activation', async () => {
      usersRepository.update.mockResolvedValue({ affected: 1, raw: {}, generatedMaps: [] });

      await service.activateUser(userId, hashedPassword);

      expect(usersRepository.update).toHaveBeenCalledWith(
        userId,
        expect.objectContaining({
          password: hashedPassword,
          account_status: 'active',
          is_active: true,
          activation_token: null,
          token_expiry: null,
        }),
      );
    });

    it('should return void', async () => {
      usersRepository.update.mockResolvedValue({ affected: 1, raw: {}, generatedMaps: [] });

      const result = await service.activateUser(userId, hashedPassword);

      expect(result).toBeUndefined();
    });

    it('should handle activation when user does not exist', async () => {
      usersRepository.update.mockResolvedValue({ affected: 0, raw: {}, generatedMaps: [] });

      await service.activateUser(999, hashedPassword);

      expect(usersRepository.update).toHaveBeenCalledWith(999, {
        password: hashedPassword,
        account_status: 'active',
        is_active: true,
        activation_token: null,
        token_expiry: null,
      });
    });
  });

  describe('createProfileForUser', () => {
    const userId = 1;

    const mockProfile: Profile = {
      id: 1,
      user_id: userId,
      first_name: null,
      last_name: null,
      phone: null,
      company_role: null,
      hire_date: null,
      profile_picture: null,
      professional_email: null,
      created_at: new Date(),
      updated_at: new Date(),
      user: mockUser,
    };

    it('should create a profile for user', async () => {
      profileRepository.create.mockReturnValue(mockProfile);
      profileRepository.save.mockResolvedValue(mockProfile);

      const result = await service.createProfileForUser(userId);

      expect(profileRepository.create).toHaveBeenCalledWith({
        user_id: userId,
      });
      expect(profileRepository.save).toHaveBeenCalledWith(mockProfile);
      expect(result).toEqual(mockProfile);
      expect(result.user_id).toBe(userId);
    });

    it('should create empty profile with only user_id', async () => {
      const emptyProfile = {
        id: 2,
        user_id: 5,
        first_name: null,
        last_name: null,
      };
      profileRepository.create.mockReturnValue(emptyProfile as Profile);
      profileRepository.save.mockResolvedValue(emptyProfile as Profile);

      const result = await service.createProfileForUser(5);

      expect(profileRepository.create).toHaveBeenCalledWith({
        user_id: 5,
      });
      expect(result.user_id).toBe(5);
    });

    it('should return the created profile', async () => {
      profileRepository.create.mockReturnValue(mockProfile);
      profileRepository.save.mockResolvedValue(mockProfile);

      const result = await service.createProfileForUser(userId);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.user_id).toBe(userId);
    });

    it('should handle profile creation for different user ids', async () => {
      const profiles = [
        { id: 1, user_id: 1 },
        { id: 2, user_id: 2 },
        { id: 3, user_id: 3 },
      ];

      for (const profileData of profiles) {
        const profile = { ...mockProfile, ...profileData };
        profileRepository.create.mockReturnValue(profile as Profile);
        profileRepository.save.mockResolvedValue(profile as Profile);

        const result = await service.createProfileForUser(profileData.user_id);

        expect(profileRepository.create).toHaveBeenCalledWith({
          user_id: profileData.user_id,
        });
        expect(result.user_id).toBe(profileData.user_id);
      }
    });
  });
});
