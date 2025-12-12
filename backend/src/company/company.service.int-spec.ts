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

describe('CompanyService (MariaDB Integration)', () => {
  let service: CompanyService;
  let repository: Repository<Company>;
  let dataSource: DataSource;
  let app: TestingModule;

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
        TypeOrmModule.forFeature([Company]),
      ],
      providers: [CompanyService],
    }).compile();

    app = module;
    service = module.get<CompanyService>(CompanyService);
    repository = module.get<Repository<Company>>(getRepositoryToken(Company));
    dataSource = module.get<DataSource>(DataSource);
  });

  beforeEach(async () => {
    await repository.query('SET FOREIGN_KEY_CHECKS=0;');
    await repository.clear();
    await repository.query('SET FOREIGN_KEY_CHECKS=1;');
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
});
