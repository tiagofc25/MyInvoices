// test/company.service.int-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Company } from './entities/company.entity';
import { CompanyService } from './company.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  CompanyAlreadyExistsException,
  CompanyNotFoundException,
} from './exceptions/company.exceptions';
import { LegalForm, CreateCompanyDto } from './dto/create-company.dto';
import { AppEntities } from '../../src/entities';
import { S3Service } from '../s3/s3.service';
import { InvoiceArticle } from 'src/invoice-article/entities/invoice-article.entity';
import { Payment } from 'src/payment/entities/payment.entity';
import { Invoice } from 'src/invoice/entities/invoice.entity';
import { Article } from 'src/article/entities/article.entity';
import { Client } from 'src/client/entities/client.entity';
import { CompanyUser } from 'src/company-user/entities/company-user.entity';
import { PaymentMethod } from 'src/payment-method/entities/payment-method.entity';
import { InvoiceSequence } from 'src/invoice-sequence/entities/invoice-sequence.entity';

describe('CompanyService (MariaDB Integration)', () => {
  let service: CompanyService;
  let repository: Repository<Company>;
  let invoiceArticleRepository: Repository<InvoiceArticle>;
  let paymentRepository: Repository<Payment>;
  let invoiceRepository: Repository<Invoice>;
  let articleRepository: Repository<Article>;
  let clientRepository: Repository<Client>;
  let companyUserRepository: Repository<CompanyUser>;
  let paymentMethodRepository: Repository<PaymentMethod>;
  let invoiceSequenceRepository: Repository<InvoiceSequence>;
  let dataSource: DataSource;
  let app: TestingModule;
  let s3Service: S3Service;

  const mockS3Service = {
    uploadFile: jest.fn(),
    uploadCompanyLogo: jest
      .fn()
      .mockResolvedValue('https://example.com/logo-uploaded.jpg'),
    uploadProfilePhoto: jest.fn(),
    getFile: jest.fn(),
    deleteFile: jest.fn(),
    fileExists: jest.fn(),
    getSignedUrl: jest.fn(),
    extractKeyFromUrl: jest.fn(),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'mariadb',
          host: process.env.DB_HOST || 'localhost',
          port: Number(process.env.DB_PORT) || 3306,
          username: process.env.DB_USER || 'test_user',
          password: process.env.DB_PASSWORD || 'test_password',
          database: process.env.DB_NAME || 'my_invoice_test',
          entities: AppEntities,
          synchronize: false, // OK pour tests
        }),
        TypeOrmModule.forFeature([
          Company,
          InvoiceArticle,
          Payment,
          Invoice,
          Article,
          Client,
          CompanyUser,
          PaymentMethod,
          InvoiceSequence,
        ]),
      ],
      providers: [
        CompanyService,
        {
          provide: S3Service,
          useValue: mockS3Service,
        },
      ],
    }).compile();

    app = module;
    service = module.get<CompanyService>(CompanyService);
    repository = module.get<Repository<Company>>(getRepositoryToken(Company));
    invoiceArticleRepository = module.get<Repository<InvoiceArticle>>(
      getRepositoryToken(InvoiceArticle),
    );
    paymentRepository = module.get<Repository<Payment>>(
      getRepositoryToken(Payment),
    );
    invoiceRepository = module.get<Repository<Invoice>>(
      getRepositoryToken(Invoice),
    );
    articleRepository = module.get<Repository<Article>>(
      getRepositoryToken(Article),
    );
    clientRepository = module.get<Repository<Client>>(
      getRepositoryToken(Client),
    );
    companyUserRepository = module.get<Repository<CompanyUser>>(
      getRepositoryToken(CompanyUser),
    );
    paymentMethodRepository = module.get<Repository<PaymentMethod>>(
      getRepositoryToken(PaymentMethod),
    );
    invoiceSequenceRepository = module.get<Repository<InvoiceSequence>>(
      getRepositoryToken(InvoiceSequence),
    );
    dataSource = module.get<DataSource>(DataSource);
    s3Service = module.get<S3Service>(S3Service);
  });

  beforeEach(async () => {
    await repository.query('SET FOREIGN_KEY_CHECKS=0;');
    await invoiceArticleRepository.clear();
    await paymentRepository.clear();
    await invoiceRepository.clear();
    await articleRepository.clear();
    await clientRepository.clear();
    await companyUserRepository.clear();
    await paymentMethodRepository.clear();
    await invoiceSequenceRepository.clear();
    await repository.clear();
    await repository.query('SET FOREIGN_KEY_CHECKS=1;');
    jest.clearAllMocks();
  });

  afterAll(async () => {
    if (dataSource && dataSource.isInitialized) {
      await dataSource.destroy();
    }
    if (app) {
      await app.close();
    }
  });

  function createCompanyDto(
    overrides?: Partial<CreateCompanyDto>,
  ): CreateCompanyDto {
    return {
      name: 'Test Company',
      siret: '12345678901234',
      legal_form: LegalForm.SARL,
      rcs_city: 'Paris',
      email: 'contact@test.com',
      ...overrides,
    };
  }

  it('should create a new company', async () => {
    const dto = createCompanyDto();
    const company = await service.create(dto);

    expect(company).toBeDefined();
    expect(company.id).toBeDefined();
    expect(company.name).toBe(dto.name);
    expect(company.siret).toBe(dto.siret);
  });

  it('should throw if company with same SIRET exists', async () => {
    const dto = createCompanyDto({ siret: '11111111111111' });
    await service.create(dto);

    await expect(service.create(dto)).rejects.toThrow(
      CompanyAlreadyExistsException,
    );
  });

  it('should find all companies', async () => {
    await service.create(createCompanyDto({ siret: '00000000000001' }));
    await service.create(createCompanyDto({ siret: '00000000000002' }));

    const companies = await service.findAll();
    expect(companies.length).toBe(2);
  });

  it('should find one company by id', async () => {
    const dto = createCompanyDto({ siret: '55555555555555' });
    const created = await service.create(dto);

    const found = await service.findOne(created.id);
    expect(found.id).toBe(created.id);
    expect(found.name).toBe(dto.name);
  });

  it('should throw if company not found', async () => {
    await expect(service.findOne(999)).rejects.toThrow(
      CompanyNotFoundException,
    );
  });

  it('should update a company', async () => {
    const created = await service.create(
      createCompanyDto({ siret: '22222222222222' }),
    );

    const updated = await service.update(created.id, { name: 'NewName' });
    expect(updated.name).toBe('NewName');
  });

  it('should remove a company', async () => {
    const created = await service.create(
      createCompanyDto({ siret: '33333333333333' }),
    );

    await service.remove(created.id);
    await expect(service.findOne(created.id)).rejects.toThrow(
      CompanyNotFoundException,
    );
  });

  it('should update a company with logo file upload', async () => {
    const created = await service.create(
      createCompanyDto({ siret: '44444444444444' }),
    );

    // Créer un faux fichier image
    const fakeFile = {
      buffer: Buffer.from('fake-image-data-for-logo'),
      mimetype: 'image/png',
      originalname: 'company-logo.png',
    };

    const updated = await service.update(
      created.id,
      { name: 'Updated With Logo' },
      fakeFile,
    );

    expect(updated.name).toBe('Updated With Logo');
    expect(mockS3Service.uploadCompanyLogo).toHaveBeenCalledWith(
      created.id,
      fakeFile.buffer,
      fakeFile.mimetype,
      fakeFile.originalname,
    );
    expect(updated.logo_url).toBe('https://example.com/logo-uploaded.jpg');
  });

  it('should update a company without logo file upload', async () => {
    const created = await service.create(
      createCompanyDto({ siret: '55555555555555' }),
    );

    const updated = await service.update(created.id, {
      name: 'Updated Without Logo',
    });

    expect(updated.name).toBe('Updated Without Logo');
    expect(mockS3Service.uploadCompanyLogo).not.toHaveBeenCalled();
  });
});
