import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { ProfileService } from './profile.service';
import { Profile } from './entities/profile.entity';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { S3Service } from '../s3/s3.service';

type MockRepository<T> = {
  find: jest.Mock;
  findOne: jest.Mock;
  create: jest.Mock;
  save: jest.Mock;
  delete: jest.Mock;
};

const createMockRepository = <T>(): MockRepository<T> => ({
  find: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  delete: jest.fn(),
});

const mockS3Service = {
  uploadFile: jest.fn(),
  uploadCompanyLogo: jest.fn(),
  uploadProfilePhoto: jest.fn(),
  getFile: jest.fn(),
  deleteFile: jest.fn(),
  fileExists: jest.fn(),
  getSignedUrl: jest.fn(),
  extractKeyFromUrl: jest.fn(),
};

describe('ProfileService', () => {
  let service: ProfileService;
  let profileRepository: MockRepository<Profile>;

  const mockProfile: Profile = {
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
    user: null,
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
      providers: [
        ProfileService,
        {
          provide: getRepositoryToken(Profile),
          useFactory: createMockRepository,
        },
        {
          provide: S3Service,
          useValue: mockS3Service,
        },
      ],
    }).compile();

    service = module.get<ProfileService>(ProfileService);
    profileRepository = module.get<MockRepository<Profile>>(
      getRepositoryToken(Profile),
    );

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should return a message indicating profile creation', () => {
      const result = service.create(createProfileDto);

      expect(result).toBe('This action adds a new profile');
    });
  });

  describe('findAll', () => {
    it('should return a message indicating all profiles', () => {
      const result = service.findAll();

      expect(result).toBe('This action returns all profile');
    });
  });

  describe('findOne', () => {
    it('should return a profile by id', async () => {
      profileRepository.findOne.mockResolvedValue(mockProfile);

      const result = await service.findOne(1);

      expect(profileRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['user'],
      });
      expect(result).toEqual(mockProfile);
      expect(result.id).toBe(1);
    });

    it('should throw NotFoundException if profile does not exist', async () => {
      profileRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
      expect(profileRepository.findOne).toHaveBeenCalledWith({
        where: { id: 999 },
        relations: ['user'],
      });
    });

    it('should include the id in the error message', async () => {
      profileRepository.findOne.mockResolvedValue(null);

      try {
        await service.findOne(42);
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
        expect(error.message).toContain('42');
      }
    });
  });

  describe('findOneByUserId', () => {
    it('should return a profile by user id', async () => {
      profileRepository.findOne.mockResolvedValue(mockProfile);

      const result = await service.findOneByUserId(1);

      expect(profileRepository.findOne).toHaveBeenCalledWith({
        where: { user_id: 1 },
      });
      expect(result).toEqual(mockProfile);
      expect(result.user_id).toBe(1);
    });

    it('should throw NotFoundException if profile does not exist for user', async () => {
      profileRepository.findOne.mockResolvedValue(null);

      await expect(service.findOneByUserId(999)).rejects.toThrow(NotFoundException);
      expect(profileRepository.findOne).toHaveBeenCalledWith({
        where: { user_id: 999 },
      });
    });

    it('should include the user id in the error message', async () => {
      profileRepository.findOne.mockResolvedValue(null);

      try {
        await service.findOneByUserId(42);
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
        expect(error.message).toContain('42');
      }
    });
  });

  describe('update', () => {
    it('should update an existing profile', async () => {
      const updateDto: UpdateProfileDto = { first_name: 'Jane', last_name: 'Smith' };
      const updatedProfile: Profile = { ...mockProfile, ...updateDto };

      profileRepository.findOne.mockResolvedValue(mockProfile);
      profileRepository.save.mockResolvedValue(updatedProfile);

      const result = await service.update(1, updateDto);

      expect(profileRepository.findOne).toHaveBeenCalledWith({
        where: { user_id: 1 },
      });
      expect(profileRepository.save).toHaveBeenCalledWith(
        expect.objectContaining(updateDto),
      );
      expect(result.first_name).toBe('Jane');
      expect(result.last_name).toBe('Smith');
    });

    it('should upload profile picture when file is provided', async () => {
      const updateDto: UpdateProfileDto = { first_name: 'Jane' };
      const updatedProfile: Profile = { 
        ...mockProfile, 
        first_name: 'Jane',
        profile_picture: 'https://example.com/profile-uploaded.jpg',
      };
      
      // Créer un faux fichier image
      const fakeFile = {
        buffer: Buffer.from('fake-image-data'),
        mimetype: 'image/jpeg',
        originalname: 'profile.jpg',
      };

      const uploadedUrl = 'https://example.com/profile-uploaded.jpg';
      mockS3Service.uploadFile.mockResolvedValue(uploadedUrl);

      profileRepository.findOne.mockResolvedValue(mockProfile);
      profileRepository.save.mockResolvedValue(updatedProfile);

      const result = await service.update(1, updateDto, fakeFile);

      expect(mockS3Service.uploadFile).toHaveBeenCalledWith(
        expect.stringContaining('groupe_07/profil/1_'),
        fakeFile.buffer,
        fakeFile.mimetype,
      );
      expect(mockS3Service.uploadFile).toHaveBeenCalledTimes(1);
      expect(profileRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ profile_picture: uploadedUrl }),
      );
      expect(result.profile_picture).toBe(uploadedUrl);
    });

    it('should not upload profile picture when no file is provided', async () => {
      const updateDto: UpdateProfileDto = { first_name: 'Jane' };
      const updatedProfile: Profile = { ...mockProfile, first_name: 'Jane' };

      profileRepository.findOne.mockResolvedValue(mockProfile);
      profileRepository.save.mockResolvedValue(updatedProfile);

      const result = await service.update(1, updateDto);

      expect(mockS3Service.uploadFile).not.toHaveBeenCalled();
      expect(result.first_name).toBe('Jane');
    });

    it('should update multiple fields at once', async () => {
      const updateDto: UpdateProfileDto = {
        first_name: 'Jane',
        phone: '0698765432',
        company_role: 'Senior Developer',
      };
      const updatedProfile: Profile = { ...mockProfile, ...updateDto };

      profileRepository.findOne.mockResolvedValue(mockProfile);
      profileRepository.save.mockResolvedValue(updatedProfile);

      const result = await service.update(1, updateDto);

      expect(result.first_name).toBe('Jane');
      expect(result.phone).toBe('0698765432');
      expect(result.company_role).toBe('Senior Developer');
    });

    it('should throw NotFoundException if profile does not exist', async () => {
      const updateDto: UpdateProfileDto = { first_name: 'Jane' };
      profileRepository.findOne.mockResolvedValue(null);

      await expect(service.update(999, updateDto)).rejects.toThrow(NotFoundException);
      expect(profileRepository.save).not.toHaveBeenCalled();
    });

    it('should not modify fields not provided in update', async () => {
      const updateDto: UpdateProfileDto = { first_name: 'Jane' };
      const updatedProfile: Profile = { ...mockProfile, first_name: 'Jane' };

      profileRepository.findOne.mockResolvedValue(mockProfile);
      profileRepository.save.mockResolvedValue(updatedProfile);

      const result = await service.update(1, updateDto);

      expect(result.first_name).toBe('Jane');
      expect(result.last_name).toBe(mockProfile.last_name);
      expect(result.phone).toBe(mockProfile.phone);
    });

    it('should use Object.assign to merge update data', async () => {
      const updateDto: UpdateProfileDto = { first_name: 'Jane' };
      const profileToUpdate = { ...mockProfile };
      const updatedProfile: Profile = { ...profileToUpdate, first_name: 'Jane' };

      profileRepository.findOne.mockResolvedValue(profileToUpdate);
      profileRepository.save.mockImplementation((profile) => Promise.resolve(profile));

      const result = await service.update(1, updateDto);

      expect(profileRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ first_name: 'Jane' }),
      );
      expect(result.first_name).toBe('Jane');
    });
  });

  describe('remove', () => {
    it('should return a message indicating profile removal', () => {
      const result = service.remove(1);

      expect(result).toBe('This action removes a #1 profile');
    });

    it('should include the id in the removal message', () => {
      const result = service.remove(42);

      expect(result).toBe('This action removes a #42 profile');
    });
  });
});
