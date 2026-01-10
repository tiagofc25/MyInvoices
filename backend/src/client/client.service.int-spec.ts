// test/client.service.int-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Client } from './entities/client.entity';
import { Company } from 'src/company/entities/company.entity';
import { Invoice } from 'src/invoice/entities/invoice.entity';
import { ClientService } from './client.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  ClientAlreadyExistException,
  ClientNotFoundExcepetion,
  ClientHasInvoicesException,
} from './exceptions/client.exceptions';
import { CreateClientDto } from './dto/create-client.dto';
import { AppEntities } from '../../src/entities';
import { CompanyStatus } from 'src/company/enums/company-status.enum';

describe('ClientService (MariaDB Integration)', () => {
  let service: ClientService;
  let repository: Repository<Client>;
  let companyRepository: Repository<Company>;
  let invoiceRepository: Repository<Invoice>;
  let dataSource: DataSource;
  let app: TestingModule;
  let testCompany: Company;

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
          synchronize: false,
          retryAttempts: 1,
          retryDelay: 1000,
        }),
        TypeOrmModule.forFeature([Client, Company, Invoice]),
      ],
      providers: [ClientService],
    }).compile();

    app = module;
    service = module.get<ClientService>(ClientService);
    repository = module.get<Repository<Client>>(getRepositoryToken(Client));
    companyRepository = module.get<Repository<Company>>(
      getRepositoryToken(Company),
    );
    invoiceRepository = module.get<Repository<Invoice>>(
      getRepositoryToken(Invoice),
    );
    dataSource = module.get<DataSource>(DataSource);
  });

  beforeEach(async () => {
    await repository.query('SET FOREIGN_KEY_CHECKS=0;');
    await invoiceRepository.clear();
    await repository.clear();
    await companyRepository.clear();
    await repository.query('SET FOREIGN_KEY_CHECKS=1;');

    testCompany = await companyRepository.save({
      name: 'Test Company',
      siret: '12345678900000',
      status: CompanyStatus.ACTIVE,
      country: 'FR',
    });
  });

  afterAll(async () => {
    if (dataSource && dataSource.isInitialized) {
      await dataSource.destroy();
    }
    if (app) {
      await app.close();
    }
  });

  function createClientDto(
    overrides?: Partial<CreateClientDto>,
  ): CreateClientDto {
    return {
      name: 'Test Client',
      company_registration_number: '98765432100001',
      email: 'contact@client.com',
      ...overrides,
    };
  }

  it('should create a new client', async () => {
    const dto = createClientDto();
    const client = await service.create(testCompany.id, dto);

    expect(client).toBeDefined();
    expect(client.id).toBeDefined();
    expect(client.name).toBe(dto.name);
    expect(client.company_registration_number).toBe(
      dto.company_registration_number,
    );
    expect(client.company_id).toBe(testCompany.id);
  });

  it('should throw if client with same CRN exists for same company', async () => {
    const dto = createClientDto({
      company_registration_number: '11111111100001',
    });
    await service.create(testCompany.id, dto);

    await expect(service.create(testCompany.id, dto)).rejects.toThrow(
      ClientAlreadyExistException,
    );
  });

  it('should allow same CRN for different companies', async () => {
    const secondCompany = await companyRepository.save({
      name: 'Second Company',
      siret: '11111111100000',
      status: CompanyStatus.ACTIVE,
      country: 'FR',
    });

    const dto = createClientDto({
      company_registration_number: '99999999900001',
    });

    const client1 = await service.create(testCompany.id, dto);
    const client2 = await service.create(secondCompany.id, dto);

    expect(client1.id).not.toBe(client2.id);
    expect(client1.company_id).toBe(testCompany.id);
    expect(client2.company_id).toBe(secondCompany.id);
  });

  it('should find all clients for a company', async () => {
    await service.create(
      testCompany.id,
      createClientDto({ company_registration_number: '00000000000001' }),
    );
    await service.create(
      testCompany.id,
      createClientDto({ company_registration_number: '00000000000002' }),
    );

    const clients = await service.findAll(testCompany.id);
    expect(clients.length).toBe(2);
  });

  it('should return empty array if no clients', async () => {
    const clients = await service.findAll(testCompany.id);
    expect(clients).toEqual([]);
  });

  it('should only return clients for the specified company', async () => {
    const secondCompany = await companyRepository.save({
      name: 'Second Company',
      siret: '22222222200000',
      status: CompanyStatus.ACTIVE,
      country: 'FR',
    });

    await service.create(
      testCompany.id,
      createClientDto({ company_registration_number: '11111111100001' }),
    );
    await service.create(
      secondCompany.id,
      createClientDto({ company_registration_number: '22222222200001' }),
    );

    const clients = await service.findAll(testCompany.id);
    expect(clients.length).toBe(1);
    expect(clients[0].company_id).toBe(testCompany.id);
  });

  it('should find one client by id', async () => {
    const dto = createClientDto({
      company_registration_number: '55555555500001',
    });
    const created = await service.create(testCompany.id, dto);

    const found = await service.findOne(testCompany.id, created.id);
    expect(found.id).toBe(created.id);
    expect(found.name).toBe(dto.name);
  });

  it('should throw if client not found', async () => {
    await expect(service.findOne(testCompany.id, 999)).rejects.toThrow(
      ClientNotFoundExcepetion,
    );
  });

  it('should throw if client belongs to another company', async () => {
    const secondCompany = await companyRepository.save({
      name: 'Second Company',
      siret: '33333333300000',
      status: CompanyStatus.ACTIVE,
      country: 'FR',
    });

    const client = await service.create(secondCompany.id, createClientDto());

    await expect(service.findOne(testCompany.id, client.id)).rejects.toThrow(
      ClientNotFoundExcepetion,
    );
  });

  it('should update a client', async () => {
    const created = await service.create(
      testCompany.id,
      createClientDto({ company_registration_number: '44444444400001' }),
    );

    const updated = await service.update(testCompany.id, created.id, {
      name: 'Updated Name',
    });
    expect(updated.name).toBe('Updated Name');
  });

  it('should throw if updating CRN to one already used by another client', async () => {
    await service.create(
      testCompany.id,
      createClientDto({ company_registration_number: '11111111100001' }),
    );
    const client2 = await service.create(
      testCompany.id,
      createClientDto({ company_registration_number: '22222222200001' }),
    );

    await expect(
      service.update(testCompany.id, client2.id, {
        company_registration_number: '11111111100001',
      }),
    ).rejects.toThrow(ClientAlreadyExistException);
  });

  it('should allow updating client with its own CRN', async () => {
    const created = await service.create(
      testCompany.id,
      createClientDto({ company_registration_number: '66666666600001' }),
    );

    const updated = await service.update(testCompany.id, created.id, {
      company_registration_number: '66666666600001',
      name: 'Updated Name',
    });

    expect(updated.name).toBe('Updated Name');
    expect(updated.company_registration_number).toBe('66666666600001');
  });

  it('should remove a client without invoices', async () => {
    const created = await service.create(
      testCompany.id,
      createClientDto({ company_registration_number: '77777777700001' }),
    );

    await service.remove(testCompany.id, created.id);

    await expect(service.findOne(testCompany.id, created.id)).rejects.toThrow(
      ClientNotFoundExcepetion,
    );
  });

  it('should throw ClientHasInvoicesException when removing client with invoices', async () => {
    const created = await service.create(
      testCompany.id,
      createClientDto({ company_registration_number: '88888888800001' }),
    );

    // Créer une facture pour ce client
    await invoiceRepository.save({
      company_id: testCompany.id,
      client_id: created.id,
      invoice_number: 'FAC-TEST-001',
      invoice_date: new Date(),
      status: 'draft',
      currency: 'EUR',
    });

    await expect(service.remove(testCompany.id, created.id)).rejects.toThrow(
      ClientHasInvoicesException,
    );
  });

  it('should throw if removing client from another company', async () => {
    const secondCompany = await companyRepository.save({
      name: 'Second Company',
      siret: '99999999900000',
      status: CompanyStatus.ACTIVE,
      country: 'FR',
    });

    const client = await service.create(secondCompany.id, createClientDto());

    await expect(service.remove(testCompany.id, client.id)).rejects.toThrow(
      ClientNotFoundExcepetion,
    );
  });

  it('should archive a client', async () => {
    const created = await service.create(
      testCompany.id,
      createClientDto({ company_registration_number: '10101010100001' }),
    );

    const archived = await service.archive(testCompany.id, created.id);

    expect(archived.archived).toBe(true);
  });

  it('should find invoices for a client', async () => {
    const created = await service.create(
      testCompany.id,
      createClientDto({ company_registration_number: '30303030300001' }),
    );

    await invoiceRepository.save([
      {
        company_id: testCompany.id,
        client_id: created.id,
        invoice_number: 'FAC-001',
        invoice_date: new Date(),
        status: 'paid',
        currency: 'EUR',
      },
      {
        company_id: testCompany.id,
        client_id: created.id,
        invoice_number: 'FAC-002',
        invoice_date: new Date(),
        status: 'sent',
        currency: 'EUR',
      },
    ]);

    const invoices = await service.findInvoices(testCompany.id, created.id);

    expect(invoices.length).toBe(2);
  });

  it('should get balance for a client', async () => {
    const created = await service.create(
      testCompany.id,
      createClientDto({ company_registration_number: '40404040400001' }),
    );

    await invoiceRepository.save([
      {
        company_id: testCompany.id,
        client_id: created.id,
        invoice_number: 'FAC-001',
        invoice_date: new Date(),
        status: 'paid',
        total_ttc: 3000,
        currency: 'EUR',
      },
      {
        company_id: testCompany.id,
        client_id: created.id,
        invoice_number: 'FAC-002',
        invoice_date: new Date(),
        status: 'sent',
        total_ttc: 4800,
        currency: 'EUR',
      },
    ]);

    const balance = await service.getBalance(testCompany.id, created.id);

    expect(balance.total_due).toBe(7800);
    expect(balance.total_paid).toBe(3000);
    expect(balance.balance).toBe(4800);
  });
});
