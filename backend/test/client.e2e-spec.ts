import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { Repository, DataSource } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Client } from '../src/client/entities/client.entity';
import { Company } from '../src/company/entities/company.entity';
import { User } from '../src/users/users.entity';
import { CompanyStatus } from '../src/company/enums/company-status.enum';

describe('ClientController (e2e)', () => {
  let app: INestApplication<App>;
  let clientRepository: Repository<Client>;
  let companyRepository: Repository<Company>;
  let userRepository: Repository<User>;
  let dataSource: DataSource;
  let jwtService: JwtService;
  let testCompany: Company;
  let testUser: User;
  let accessToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();

    clientRepository = moduleFixture.get<Repository<Client>>(
      getRepositoryToken(Client),
    );
    companyRepository = moduleFixture.get<Repository<Company>>(
      getRepositoryToken(Company),
    );
    userRepository = moduleFixture.get<Repository<User>>(
      getRepositoryToken(User),
    );
    dataSource = moduleFixture.get<DataSource>(DataSource);
    jwtService = moduleFixture.get<JwtService>(JwtService);

    // Nettoyer les tables
    await clientRepository.query('SET FOREIGN_KEY_CHECKS=0;');
    await clientRepository.clear();
    await companyRepository.clear();
    await userRepository.clear();
    await clientRepository.query('SET FOREIGN_KEY_CHECKS=1;');

    // Créer un utilisateur de test
    const hashedPassword = await bcrypt.hash('Test@123', 10);
    testUser = await userRepository.save({
      email: 'test@test.com',
      password: hashedPassword,
      is_active: true,
    });

    // Créer une company de test
    testCompany = await companyRepository.save({
      name: 'Test Company',
      siret: '12345678900000',
      status: CompanyStatus.ACTIVE,
      country: 'FR',
      legal_form: 'SARL',
      email: 'contact@testcompany.com',
    });

    // Générer un token JWT valide
    accessToken = jwtService.sign(
      { sub: testUser.id },
      {
        secret: process.env.JWT_SECRET || 'test_jwt_secret',
      },
    );
  });

  afterAll(async () => {
    if (dataSource && dataSource.isInitialized) {
      await dataSource.destroy();
    }
    if (app) {
      await app.close();
    }
  });

  describe('POST /company/:company_id/clients', () => {
    it('should create a new client', async () => {
      const createClientDto = {
        name: 'ACME Corp',
        company_registration_number: '98765432100001',
        email: 'contact@acme.com',
      };

      const response = await request(app.getHttpServer())
        .post(`/company/${testCompany.id}/clients`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send(createClientDto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe(createClientDto.name);
      expect(response.body.company_registration_number).toBe(
        createClientDto.company_registration_number,
      );
      expect(response.body.company_id).toBe(testCompany.id);
    });

    it('should fail with duplicate company_registration_number', async () => {
      const createClientDto = {
        name: 'Duplicate Client',
        company_registration_number: '98765432100001',
      };

      await request(app.getHttpServer())
        .post(`/company/${testCompany.id}/clients`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send(createClientDto)
        .expect(409);
    });

    it('should fail without authentication', async () => {
      const createClientDto = {
        name: 'No Auth Client',
        company_registration_number: '22222222200001',
      };

      await request(app.getHttpServer())
        .post(`/company/${testCompany.id}/clients`)
        .send(createClientDto)
        .expect(401);
    });

    it('should fail with invalid data', async () => {
      const invalidDto = {
        name: '',
        company_registration_number: '',
      };

      await request(app.getHttpServer())
        .post(`/company/${testCompany.id}/clients`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send(invalidDto)
        .expect(400);
    });
  });

  describe('GET /company/:company_id/clients', () => {
    it('should return all clients for a company', async () => {
      // Créer un deuxième client
      await clientRepository.save({
        name: 'Second Client',
        company_registration_number: '11111111100001',
        company_id: testCompany.id,
      });

      const response = await request(app.getHttpServer())
        .get(`/company/${testCompany.id}/clients`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThanOrEqual(2);
    });

    it('should return empty array for company with no clients', async () => {
      // Créer une nouvelle company sans clients
      const emptyCompany = await companyRepository.save({
        name: 'Empty Company',
        siret: '99999999999999',
        status: CompanyStatus.ACTIVE,
        country: 'FR',
        legal_form: 'SARL',
        email: 'empty@test.com',
      });

      const response = await request(app.getHttpServer())
        .get(`/company/${emptyCompany.id}/clients`)
        .expect(200);

      expect(response.body).toEqual([]);
    });
  });

  describe('GET /company/:company_id/clients/:client_id', () => {
    it('should return a specific client', async () => {
      const client = await clientRepository.save({
        name: 'Test Client',
        company_registration_number: '33333333300001',
        company_id: testCompany.id,
      });

      const response = await request(app.getHttpServer())
        .get(`/company/${testCompany.id}/clients/${client.id}`)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe(client.name);
      expect(response.body.company_registration_number).toBe(
        client.company_registration_number,
      );
    });

    it('should return 404 if client not found', async () => {
      await request(app.getHttpServer())
        .get(`/company/${testCompany.id}/clients/99999`)
        .expect(404);
    });

    it('should return 404 if client belongs to different company', async () => {
      const otherCompany = await companyRepository.save({
        name: 'Other Company',
        siret: '88888888888888',
        status: CompanyStatus.ACTIVE,
        country: 'FR',
        legal_form: 'SARL',
        email: 'other@test.com',
      });

      const client = await clientRepository.save({
        name: 'Other Company Client',
        company_registration_number: '44444444400001',
        company_id: otherCompany.id,
      });

      await request(app.getHttpServer())
        .get(`/company/${testCompany.id}/clients/${client.id}`)
        .expect(404);
    });
  });

  describe('PATCH /company/:company_id/clients/:client_id', () => {
    it('should update a client', async () => {
      const client = await clientRepository.save({
        name: 'Client To Update',
        company_registration_number: '55555555500001',
        company_id: testCompany.id,
      });

      const updateDto = {
        name: 'Updated Client Name',
        email: 'updated@client.com',
      };

      const response = await request(app.getHttpServer())
        .patch(`/company/${testCompany.id}/clients/${client.id}`)
        .send(updateDto)
        .expect(200);

      expect(response.body.name).toBe(updateDto.name);
      expect(response.body.email).toBe(updateDto.email);
    });

    it('should return 404 if client not found', async () => {
      const updateDto = {
        name: 'Updated Name',
      };

      await request(app.getHttpServer())
        .patch(`/company/${testCompany.id}/clients/99999`)
        .send(updateDto)
        .expect(404);
    });

    it('should fail with duplicate company_registration_number', async () => {
      const client1 = await clientRepository.save({
        name: 'Client 1',
        company_registration_number: '66666666600001',
        company_id: testCompany.id,
      });

      const client2 = await clientRepository.save({
        name: 'Client 2',
        company_registration_number: '77777777700001',
        company_id: testCompany.id,
      });

      const updateDto = {
        company_registration_number: client1.company_registration_number,
      };

      await request(app.getHttpServer())
        .patch(`/company/${testCompany.id}/clients/${client2.id}`)
        .send(updateDto)
        .expect(409);
    });
  });

  describe('PATCH /company/:company_id/clients/:client_id/archive', () => {
    it('should archive a client', async () => {
      const client = await clientRepository.save({
        name: 'Client To Archive',
        company_registration_number: '88888888800001',
        company_id: testCompany.id,
        archived: false,
      });

      const response = await request(app.getHttpServer())
        .patch(`/company/${testCompany.id}/clients/${client.id}/archive`)
        .expect(200);

      expect(response.body.archived).toBe(true);
    });

    it('should return 404 if client not found', async () => {
      await request(app.getHttpServer())
        .patch(`/company/${testCompany.id}/clients/99999/archive`)
        .expect(404);
    });
  });

  describe('GET /company/:company_id/clients/:client_id/invoices', () => {
    it('should return invoices for a client', async () => {
      const client = await clientRepository.save({
        name: 'Client With Invoices',
        company_registration_number: '99999999900001',
        company_id: testCompany.id,
      });

      const response = await request(app.getHttpServer())
        .get(`/company/${testCompany.id}/clients/${client.id}/invoices`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should return 404 if client not found', async () => {
      await request(app.getHttpServer())
        .get(`/company/${testCompany.id}/clients/99999/invoices`)
        .expect(404);
    });
  });

  describe('GET /company/:company_id/clients/:client_id/balance', () => {
    it('should return balance for a client', async () => {
      const client = await clientRepository.save({
        name: 'Client Balance',
        company_registration_number: '10101010100001',
        company_id: testCompany.id,
      });

      const response = await request(app.getHttpServer())
        .get(`/company/${testCompany.id}/clients/${client.id}/balance`)
        .expect(200);

      expect(response.body).toHaveProperty('balance');
      expect(typeof response.body.balance).toBe('number');
    });

    it('should return 404 if client not found', async () => {
      await request(app.getHttpServer())
        .get(`/company/${testCompany.id}/clients/99999/balance`)
        .expect(404);
    });
  });

  describe('DELETE /company/:company_id/clients/:client_id', () => {
    it('should delete a client', async () => {
      const client = await clientRepository.save({
        name: 'Client To Delete',
        company_registration_number: '12121212100001',
        company_id: testCompany.id,
      });

      await request(app.getHttpServer())
        .delete(`/company/${testCompany.id}/clients/${client.id}`)
        .expect(200);

      // Vérifier que le client a bien été supprimé
      await request(app.getHttpServer())
        .get(`/company/${testCompany.id}/clients/${client.id}`)
        .expect(404);
    });

    it('should return 404 if client not found', async () => {
      await request(app.getHttpServer())
        .delete(`/company/${testCompany.id}/clients/99999`)
        .expect(404);
    });
  });
});
