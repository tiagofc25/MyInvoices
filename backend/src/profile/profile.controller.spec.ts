import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Profile } from './entities/profile.entity';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';

const mockProfileService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  findOneByUserId: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

const mockJwtService = {
  verify: jest.fn(),
  sign: jest.fn(),
};

const mockConfigService = {
  get: jest.fn().mockReturnValue('test-secret'),
};

describe('ProfileController', () => {
  let controller: ProfileController;
  let service: typeof mockProfileService;

  const mockProfile: Partial<Profile> = {
    id: 1,
    user_id: 1,
    first_name: 'John',
    last_name: 'Doe',
    phone: '0612345678',
    company_role: 'Developer',
    hire_date: new Date('2023-01-01'),
    profile_picture: 'https://example.com/picture.jpg',
    professional_email: 'john.doe@example.com',
    created_at: new Date(),
    updated_at: new Date(),
  };

  const mockUser: JwtPayload = {
    sub: 1,
    iat: 1234567890,
    exp: 1234567890,
  };

  const createProfileDto: CreateProfileDto = {
    first_name: 'John',
    last_name: 'Doe',
    phone: '0612345678',
    company_role: 'Developer',
    hire_date: '2023-01-01',
    professional_email: 'john.doe@example.com',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProfileController],
      providers: [
        {
          provide: ProfileService,
          useValue: mockProfileService,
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

    controller = module.get<ProfileController>(ProfileController);
    service = mockProfileService;

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new profile', async () => {
      service.create.mockResolvedValue('This action adds a new profile');

      const result = await controller.create(createProfileDto);

      expect(service.create).toHaveBeenCalledWith(createProfileDto);
      expect(service.create).toHaveBeenCalledTimes(1);
      expect(result).toBe('This action adds a new profile');
    });
  });

  describe('findAll', () => {
    it('should return all profiles', async () => {
      service.findAll.mockResolvedValue('This action returns all profile');

      const result = await controller.findAll();

      expect(service.findAll).toHaveBeenCalled();
      expect(service.findAll).toHaveBeenCalledTimes(1);
      expect(result).toBe('This action returns all profile');
    });
  });

  describe('getProfileByUserId', () => {
    it('should return a profile by user id', async () => {
      service.findOneByUserId.mockResolvedValue(mockProfile);

      const result = await controller.getProfileByUserId(1, mockUser);

      expect(service.findOneByUserId).toHaveBeenCalledWith(1);
      expect(service.findOneByUserId).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockProfile);
    });

    it('should throw NotFoundException if profile does not exist', async () => {
      service.findOneByUserId.mockRejectedValue(
        new NotFoundException('Profil pour l\'utilisateur 999 introuvable'),
      );

      await expect(controller.getProfileByUserId(999, mockUser)).rejects.toThrow(
        NotFoundException,
      );
      expect(service.findOneByUserId).toHaveBeenCalledWith(999);
    });
  });

  describe('getProfileById', () => {
    it('should return a profile by id', async () => {
      service.findOne.mockResolvedValue(mockProfile);

      const result = await controller.getProfileById(1);

      expect(service.findOne).toHaveBeenCalledWith(1);
      expect(service.findOne).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockProfile);
    });

    it('should throw NotFoundException if profile does not exist', async () => {
      service.findOne.mockRejectedValue(
        new NotFoundException('Profil avec l\'ID 999 introuvable'),
      );

      await expect(controller.getProfileById(999)).rejects.toThrow(NotFoundException);
      expect(service.findOne).toHaveBeenCalledWith(999);
    });
  });

  describe('update', () => {
    const updateProfileDto: UpdateProfileDto = {
      first_name: 'Jane',
      last_name: 'Smith',
    };

    it('should update a profile when user owns it', async () => {
      const updatedProfile = { ...mockProfile, ...updateProfileDto };
      service.update.mockResolvedValue(updatedProfile);

      const result = await controller.update(1, updateProfileDto, undefined, mockUser);

      expect(service.update).toHaveBeenCalledWith(1, updateProfileDto, undefined);
      expect(service.update).toHaveBeenCalledTimes(1);
      expect(result).toEqual(updatedProfile);
      expect(result.first_name).toBe('Jane');
    });

    it('should update a profile with profile picture file upload', async () => {
      const updateProfileDto: UpdateProfileDto = {
        first_name: 'Jane',
      };
      const updatedProfile = { 
        ...mockProfile, 
        first_name: 'Jane',
        profile_picture: 'https://example.com/profile-uploaded.jpg',
      };
      
      // Créer un faux fichier image
      const fakeFile = {
        buffer: Buffer.from('fake-image-data'),
        mimetype: 'image/jpeg',
        originalname: 'profile.jpg',
        fieldname: 'profile_picture',
        encoding: '7bit',
        size: 2048,
      };

      service.update.mockResolvedValue(updatedProfile);

      const result = await controller.update(1, updateProfileDto, fakeFile, mockUser);

      expect(service.update).toHaveBeenCalledWith(1, updateProfileDto, fakeFile);
      expect(service.update).toHaveBeenCalledTimes(1);
      expect(result.profile_picture).toBe('https://example.com/profile-uploaded.jpg');
    });

    it('should throw ForbiddenException when user tries to update another user profile', async () => {
      const otherUser: JwtPayload = { ...mockUser, sub: 2 };

      await expect(controller.update(1, updateProfileDto, undefined, otherUser)).rejects.toThrow(
        ForbiddenException,
      );
      expect(service.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException if profile does not exist', async () => {
      service.update.mockRejectedValue(
        new NotFoundException('Profil pour l\'utilisateur 999 introuvable'),
      );

      const user: JwtPayload = { ...mockUser, sub: 999 };
      await expect(controller.update(999, updateProfileDto, undefined, user)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should remove a profile', async () => {
      service.remove.mockResolvedValue('This action removes a #1 profile');

      const result = await controller.remove('1');

      expect(service.remove).toHaveBeenCalledWith(1);
      expect(service.remove).toHaveBeenCalledTimes(1);
      expect(result).toBe('This action removes a #1 profile');
    });
  });
});
