import { Test, TestingModule } from '@nestjs/testing';
import { CompanyController } from './company.controller';
import { CompanyService } from './company.service';
import { CreateCompanyDto, LegalForm } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { Company } from './entities/company.entity';
import { CompanyNotFoundException } from './exceptions/company.exceptions';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

const mockCompanyService = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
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

describe('CompanyController', () => {
  let controller: CompanyController;
  let service: typeof mockCompanyService;

  const mockCompany: Partial<Company> = {
    id: 1,
    name: 'Test Company',
    legal_form: 'SASU',
    siret: '12345678901234',
    email: 'test@company.fr',
    country: 'FR',
    rcs_city: 'Paris',
    created_at: new Date(),
    updated_at: new Date(),
  };

  const createCompanyDto: CreateCompanyDto = {
    name: 'Test Company',
    legal_form: LegalForm.SASU,
    siret: '12345678901234',
    email: 'test@company.fr',
    rcs_city: 'Paris',
    phone_number: '0612345678',
    logo_url: 'https://example.com/logo.png',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CompanyController],
      providers: [
        {
          provide: CompanyService,
          useValue: mockCompanyService,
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

    controller = module.get<CompanyController>(CompanyController);
    service = mockCompanyService;

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a new company', async () => {
      service.create.mockResolvedValue(mockCompany);

      const result = await controller.create(createCompanyDto);

      expect(service.create).toHaveBeenCalledWith(createCompanyDto);
      expect(service.create).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockCompany);
      expect(result.name).toBe('Test Company');
    });
  });

  describe('findAll', () => {
    it('should return an array of companies', async () => {
      const mockCompanies = [
        mockCompany,
        { ...mockCompany, id: 2, name: 'Second Company', siret: '98765432101234' },
      ];
      service.findAll.mockResolvedValue(mockCompanies);

      const result = await controller.findAll();

      expect(service.findAll).toHaveBeenCalled();
      expect(service.findAll).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockCompanies);
      expect(result).toHaveLength(2);
    });

    it('should return an empty array if no company', async () => {
      service.findAll.mockResolvedValue([]);

      const result = await controller.findAll();

      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });
  });

  describe('findOne', () => {
    it('should return a company by its id', async () => {
      service.findOne.mockResolvedValue(mockCompany);

      const result = await controller.findOne('1');

      expect(service.findOne).toHaveBeenCalledWith(1);
      expect(result).toEqual(mockCompany);
    });

    it('should propagate CompanyNotFoundException if the company does not exist', async () => {
      // Arrange
      service.findOne.mockRejectedValue(new CompanyNotFoundException(999));

      // Act & Assert
      await expect(controller.findOne('999')).rejects.toThrow(CompanyNotFoundException);
      expect(service.findOne).toHaveBeenCalledWith(999);
    });
  });

  describe('update', () => {
    it('should update an existing company', async () => {
      const updateDto: UpdateCompanyDto = { name: 'Updated Company Name' };
      const updatedCompany = { ...mockCompany, name: 'Updated Company Name' };
      service.update.mockResolvedValue(updatedCompany);

      const result = await controller.update('1', updateDto);

      expect(service.update).toHaveBeenCalledWith(1, updateDto, undefined);
      expect(result.name).toBe('Updated Company Name');
    });

    it('should update an existing company with logo file upload', async () => {
      const updateDto: UpdateCompanyDto = { name: 'Updated Company Name' };
      const updatedCompany = { 
        ...mockCompany, 
        name: 'Updated Company Name',
        logo_url: 'https://example.com/logo-uploaded.jpg',
      };
      
      // Créer un faux fichier image
      const fakeFile = {
        buffer: Buffer.from('fake-image-data'),
        mimetype: 'image/png',
        originalname: 'logo.png',
        fieldname: 'logo',
        encoding: '7bit',
        size: 1024,
      };

      service.update.mockResolvedValue(updatedCompany);

      const result = await controller.update('1', updateDto, fakeFile);

      expect(service.update).toHaveBeenCalledWith(1, updateDto, fakeFile);
      expect(service.update).toHaveBeenCalledTimes(1);
      expect(result.logo_url).toBe('https://example.com/logo-uploaded.jpg');
    });

    it('should propagate CompanyNotFoundException if the company does not exist', async () => {
      const updateDto: UpdateCompanyDto = { name: 'Test' };
      service.update.mockRejectedValue(new CompanyNotFoundException(999));

      await expect(controller.update('999', updateDto)).rejects.toThrow(CompanyNotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete an existing company', async () => {
      service.remove.mockResolvedValue(undefined);

      const result = await controller.remove('1');

      expect(service.remove).toHaveBeenCalledWith(1);
      expect(result).toBeUndefined();
    });

    it('should propagate CompanyNotFoundException if the company does not exist', async () => {
      service.remove.mockRejectedValue(new CompanyNotFoundException(999));

      await expect(controller.remove('999')).rejects.toThrow(CompanyNotFoundException);
    });
  });
});