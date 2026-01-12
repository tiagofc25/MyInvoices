import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ObjectLiteral, Repository } from 'typeorm';
import { CompanyService } from './company.service';
import { Company } from './entities/company.entity';
import { CreateCompanyDto, LegalForm } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { CompanyNotFoundException, CompanyAlreadyExistsException } from './exceptions/company.exceptions';
import { S3Service } from '../s3/s3.service';


type MockRepository<T extends ObjectLiteral> = {
  create: jest.Mock;
  save: jest.Mock;
  find: jest.Mock;
  findOne: jest.Mock;
  update: jest.Mock;
  delete: jest.Mock;
};

const createMockRepository = (): MockRepository<Company> => ({
  create: jest.fn(),
  save: jest.fn(),
  find: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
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

describe('CompanyService', () => {
  let service: CompanyService;
  let companyRepository: MockRepository<Company>;

  const mockCompany: Company = {
    id: 1,
    name: 'Test Company',
    legal_form: 'SASU',
    siret: '12345678901234',
    email: 'test@company.fr',
    country: 'FR',
    rcs_city: 'Paris',
    capital: 10000,
    rcs: 'Paris B 123 456 789',
    tva_intracom: 'FR12345678901',
    street_number: '10',
    rm: '',
    street: 'Rue de la Paix',
    postal_code: '75001',
    city: 'Paris',
    phone_number: '0612345678',
    logo_url: 'https://example.com/logo.png',
    activity_category: 'IT Services',
    status: 'onboarding_pending' as any,
    created_at: new Date(),
    updated_at: new Date(),
    company_users: [],
    clients: [],
    payment_methods: [],
    invoices: [],
    articles: [],
    invoice_sequences: [],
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
      providers: [
        CompanyService,
        {
          provide: getRepositoryToken(Company),
          useFactory: createMockRepository,
        },
        {
          provide: S3Service,
          useValue: mockS3Service,
        },
      ],
    }).compile();

    service = module.get<CompanyService>(CompanyService);
    companyRepository = module.get<MockRepository<Company>>(
      getRepositoryToken(Company),
    );

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new company with success', async () => {
        companyRepository.findOne.mockResolvedValue(null);
        companyRepository.create.mockReturnValue(mockCompany);
        companyRepository.save.mockResolvedValue(mockCompany);

      const result = await service.create(createCompanyDto);

      expect(companyRepository.findOne).toHaveBeenCalledWith({
        where: { siret: createCompanyDto.siret },
      });
      expect(companyRepository.create).toHaveBeenCalledWith(createCompanyDto);
      expect(companyRepository.save).toHaveBeenCalledWith(mockCompany);
      expect(result).toEqual(mockCompany);
      expect(result.name).toBe('Test Company');
    });

    it('should throw CompanyAlreadyExistsException if the SIRET already exists', async () => {
      companyRepository.findOne.mockResolvedValue(mockCompany);

      await expect(service.create(createCompanyDto)).rejects.toThrow(
        CompanyAlreadyExistsException,
      );
      expect(companyRepository.findOne).toHaveBeenCalledWith({
        where: { siret: createCompanyDto.siret },
      });
      expect(companyRepository.create).not.toHaveBeenCalled();
      expect(companyRepository.save).not.toHaveBeenCalled();
    });

    it('should include COMPANY_SIRET_ALREADY_EXISTS error code in the exception', async () => {
      companyRepository.findOne.mockResolvedValue(mockCompany);

      try {
        await service.create(createCompanyDto);
      } catch (error) {
        expect(error).toBeInstanceOf(CompanyAlreadyExistsException);
        expect(error.getResponse()).toMatchObject({
          error: 'COMPANY_SIRET_ALREADY_EXISTS',
          message: `A company with SIRET ${createCompanyDto.siret} already exists`,
          statusCode: 400,
        });
      }
    });
  });

  describe('findAll', () => {
    it('should return an array of companies', async () => {
      const mockCompanies: Company[] = [
        mockCompany,
        { ...mockCompany, id: 2, name: 'Second Company', siret: '98765432101234' },
      ];
      companyRepository.find.mockResolvedValue(mockCompanies);

      const result = await service.findAll();

      expect(companyRepository.find).toHaveBeenCalled();
      expect(companyRepository.find).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockCompanies);
      expect(result).toHaveLength(2);
    });

    it('should return an empty array if no company', async () => {
      companyRepository.find.mockResolvedValue([]);

      const result = await service.findAll();

      expect(companyRepository.find).toHaveBeenCalled();
      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });
  });
  
  describe('findOne', () => {
    it('should return a company by its id', async () => {
      companyRepository.findOne.mockResolvedValue(mockCompany);

      // Act
      const result = await service.findOne(1);

      // Assert
      expect(companyRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
      });
      expect(result).toEqual(mockCompany);
      expect(result.id).toBe(1);
    });

    it('devrait lever CompanyNotFoundException si la company n\'existe pas', async () => {
      companyRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(CompanyNotFoundException);
      expect(companyRepository.findOne).toHaveBeenCalledWith({
        where: { id: 999 },
      });
    });

    it('devrait inclure l\'id dans le message d\'erreur', async () => {
      companyRepository.findOne.mockResolvedValue(null);

      try {
        await service.findOne(42);
      } catch (error) {
        expect(error).toBeInstanceOf(CompanyNotFoundException);
        expect(error.getResponse()).toMatchObject({
          error: 'COMPANY_NOT_FOUND',
          message: 'Company with id 42 not found',
          statusCode: 404,
        });
      }
    });
  });

  describe('update', () => {
    it('should update an existing company', async () => {
      const updateDto: UpdateCompanyDto = { name: 'Updated Company Name' };
      const updatedCompany: Company = { ...mockCompany, name: 'Updated Company Name' };

      companyRepository.findOne.mockResolvedValue(mockCompany);
      companyRepository.save.mockResolvedValue(updatedCompany);

      const result = await service.update(1, updateDto);

      expect(companyRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(companyRepository.save).toHaveBeenCalled();
      expect(result.name).toBe('Updated Company Name');
    });

    it('should upload logo file when file is provided', async () => {
      const updateDto: UpdateCompanyDto = { name: 'Updated Company Name' };
      const updatedCompany: Company = { 
        ...mockCompany, 
        name: 'Updated Company Name',
        logo_url: 'https://example.com/logo-uploaded.jpg',
      };
      
      // Créer un faux fichier image
      const fakeFile = {
        buffer: Buffer.from('fake-image-data'),
        mimetype: 'image/jpeg',
        originalname: 'logo.jpg',
      };

      const uploadedUrl = 'https://example.com/logo-uploaded.jpg';
      mockS3Service.uploadCompanyLogo.mockResolvedValue(uploadedUrl);

      companyRepository.findOne.mockResolvedValue(mockCompany);
      companyRepository.save.mockResolvedValue(updatedCompany);

      const result = await service.update(1, updateDto, fakeFile);

      expect(mockS3Service.uploadCompanyLogo).toHaveBeenCalledWith(
        1,
        fakeFile.buffer,
        fakeFile.mimetype,
        fakeFile.originalname,
      );
      expect(mockS3Service.uploadCompanyLogo).toHaveBeenCalledTimes(1);
      expect(companyRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ logo_url: uploadedUrl }),
      );
      expect(result.logo_url).toBe(uploadedUrl);
    });

    it('should not upload logo when no file is provided', async () => {
      const updateDto: UpdateCompanyDto = { name: 'Updated Company Name' };
      const updatedCompany: Company = { ...mockCompany, name: 'Updated Company Name' };

      companyRepository.findOne.mockResolvedValue(mockCompany);
      companyRepository.save.mockResolvedValue(updatedCompany);

      const result = await service.update(1, updateDto);

      expect(mockS3Service.uploadCompanyLogo).not.toHaveBeenCalled();
      expect(result.name).toBe('Updated Company Name');
    });

    it('should update multiple fields at once', async () => {
      const updateDto: UpdateCompanyDto = {
        name: 'New Name',
        email: 'new@email.fr',
        city: 'Lyon',
      };
      const updatedCompany: Company = {
        ...mockCompany,
        ...updateDto,
      };

      companyRepository.findOne.mockResolvedValue(mockCompany);
      companyRepository.save.mockResolvedValue(updatedCompany);

      const result = await service.update(1, updateDto);

      expect(result.name).toBe('New Name');
      expect(result.email).toBe('new@email.fr');
      expect(result.city).toBe('Lyon');
    });

    it('should throw CompanyNotFoundException if the company does not exist', async () => {
      const updateDto: UpdateCompanyDto = { name: 'Test' };
      companyRepository.findOne.mockResolvedValue(null);

      await expect(service.update(999, updateDto)).rejects.toThrow(
        CompanyNotFoundException,
      );
      expect(companyRepository.save).not.toHaveBeenCalled();
    });

    it('should not modify the fields not provided', async () => {
      const updateDto: UpdateCompanyDto = { name: 'Only Name Updated' };
      
      companyRepository.findOne.mockResolvedValue({ ...mockCompany });
      companyRepository.save.mockImplementation((company) => Promise.resolve(company));

      const result = await service.update(1, updateDto);

      expect(result.name).toBe('Only Name Updated');
      expect(result.email).toBe(mockCompany.email);
      expect(result.siret).toBe(mockCompany.siret);
    });

    it('should exclude SIRET from update (SIRET not allowed in UpdateDto)', async () => {
      const updateDto: UpdateCompanyDto = { 
        name: 'Updated Name',
        email: 'updated@company.fr'
      };
      
      const originalCompany = { ...mockCompany };
      companyRepository.findOne.mockResolvedValue(originalCompany);
      companyRepository.save.mockImplementation((company) => Promise.resolve(company));

      const result = await service.update(1, updateDto);

      // Le SIRET ne doit pas être modifié (il reste l'original)
      expect(result.siret).toBe(mockCompany.siret);
      // Le nom et l'email doivent être mis à jour
      expect(result.name).toBe('Updated Name');
      expect(result.email).toBe('updated@company.fr');
    });
  });

  describe('remove', () => {
    it('should delete an existing company', async () => {
      companyRepository.findOne.mockResolvedValue(mockCompany);
      companyRepository.delete.mockResolvedValue({ affected: 1, raw: {} });

      await service.remove(1);

      expect(companyRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(companyRepository.delete).toHaveBeenCalledWith(1);
    });

    it('should throw CompanyNotFoundException if the company does not exist', async () => {
      companyRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(999)).rejects.toThrow(CompanyNotFoundException);
      expect(companyRepository.delete).not.toHaveBeenCalled();
    });

    it('should return void after deletion', async () => {
      companyRepository.findOne.mockResolvedValue(mockCompany);
      companyRepository.delete.mockResolvedValue({ affected: 1, raw: {} });

      const result = await service.remove(1);

      expect(result).toBeUndefined();
    });
  });
});