import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientService } from './client.service';
import { Client } from './entities/client.entity';
import { Company } from 'src/company/entities/company.entity';
import { CompanyStatus } from 'src/company/enums/company-status.enum';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import {
  ClientAlreadyExistException,
  ClientNotFoundExcepetion,
  ClientCreationFailedException,
  ClientUpdateFailedException,
} from './exceptions/client.exceptions';

describe('ClientService', () => {
  let service: ClientService;
  let repository: Repository<Client>;

  const mockCompany: Company = {
    id: 1,
    name: 'Ma Société',
    legal_form: 'SARL',
    capital: 10000,
    siret: '12345678900000',
    rcs_city: 'Paris',
    rcs: '123456789',
    tva_intracom: 'FR12345678900',
    street_number: '10',
    rm: null,
    street: 'Rue de Paris',
    postal_code: '75001',
    city: 'Paris',
    country: 'FR',
    email: 'contact@masociete.com',
    phone_number: '0123456789',
    logo_url: null,
    activity_category: 'Tech',
    status: CompanyStatus.ACTIVE,
    created_at: new Date(),
    updated_at: new Date(),
    company_users: [],
    clients: [],
    payment_methods: [],
    invoices: [],
    articles: [],
    invoice_sequences: [],
  } as unknown as Company;

  const mockClient: Client = {
    id: 1,
    company_id: 1,
    name: 'ACME Corp',
    company_registration_number: '12345678900001',
    tva_number: 'FR12345678900',
    street_number: '10',
    street: 'Rue de Paris',
    postal_code: '75001',
    city: 'Paris',
    country: 'France',
    email: 'contact@acme.com',
    phone_number: '0123456789',
    logo_url: null,
    activity_category: 'Tech',
    default_payment_terms: 30,
    default_payment_method_id: null,
    notes: null,
    created_at: new Date(),
    updated_at: new Date(),
    company: mockCompany,
    default_payment_method: null,
    invoices: [],
  };

  const mockRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClientService,
        {
          provide: getRepositoryToken(Client),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<ClientService>(ClientService);
    repository = module.get<Repository<Client>>(getRepositoryToken(Client));

    jest.clearAllMocks();
  });

  describe('create', () => {
    const createClientDto: CreateClientDto = {
      name: 'ACME Corp',
      company_registration_number: '12345678900001',
      email: 'contact@acme.com',
    };
    const company_id = 1;

    it('should create a client successfully', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockClient);
      mockRepository.save.mockResolvedValue(mockClient);

      const result = await service.create(company_id, createClientDto);

      expect(result).toEqual(mockClient);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: {
          company_registration_number:
            createClientDto.company_registration_number,
          company_id: company_id,
        },
      });
      expect(mockRepository.create).toHaveBeenCalledWith({
        ...createClientDto,
        company_id,
      });
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should throw ClientAlreadyExistException if client already exists', async () => {
      mockRepository.findOne.mockResolvedValue(mockClient);

      await expect(service.create(company_id, createClientDto)).rejects.toThrow(
        ClientAlreadyExistException,
      );
      expect(mockRepository.create).not.toHaveBeenCalled();
      expect(mockRepository.save).not.toHaveBeenCalled();
    });

    it('should throw ClientCreationFailedException if save fails', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(mockClient);
      mockRepository.save.mockRejectedValue(new Error('Database error'));

      await expect(service.create(company_id, createClientDto)).rejects.toThrow(
        ClientCreationFailedException,
      );
    });
  });

  describe('findAll', () => {
    const company_id = 1;

    it('should return an array of clients', async () => {
      const clients = [mockClient];
      mockRepository.find.mockResolvedValue(clients);

      const result = await service.findAll(company_id);

      expect(result).toEqual(clients);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { company_id: company_id },
      });
    });

    it('should return empty array if no clients found', async () => {
      mockRepository.find.mockResolvedValue([]);

      const result = await service.findAll(company_id);

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    const company_id = 1;
    const client_id = 1;

    it('should return a client', async () => {
      mockRepository.findOne.mockResolvedValue(mockClient);

      const result = await service.findOne(company_id, client_id);

      expect(result).toEqual(mockClient);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: client_id, company_id: company_id },
      });
    });

    it('should throw ClientNotFoundExcepetion if client not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(company_id, client_id)).rejects.toThrow(
        ClientNotFoundExcepetion,
      );
    });
  });

  describe('update', () => {
    const company_id = 1;
    const client_id = 1;
    const updateClientDto: UpdateClientDto = {
      name: 'ACME Corp Updated',
    };

    it('should update a client successfully', async () => {
      const updatedClient = { ...mockClient, ...updateClientDto };
      mockRepository.findOne.mockResolvedValue(mockClient);
      mockRepository.save.mockResolvedValue(updatedClient);

      const result = await service.update(
        company_id,
        client_id,
        updateClientDto,
      );

      expect(result).toEqual(updatedClient);
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should throw ClientNotFoundExcepetion if client not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update(company_id, client_id, updateClientDto),
      ).rejects.toThrow(ClientNotFoundExcepetion);
    });

    it('should throw ClientAlreadyExistException if company registration number already exists for another client', async () => {
      const updateDtoWithCRN: UpdateClientDto = {
        company_registration_number: '99999999900001',
      };
      const existingClientWithCRN = { ...mockClient, id: 2 };

      mockRepository.findOne
        .mockResolvedValueOnce(mockClient)
        .mockResolvedValueOnce(existingClientWithCRN);

      await expect(
        service.update(company_id, client_id, updateDtoWithCRN),
      ).rejects.toThrow(ClientAlreadyExistException);
    });

    it('should allow updating with same CRN (same client)', async () => {
      const updateDtoWithSameCRN: UpdateClientDto = {
        company_registration_number: mockClient.company_registration_number,
      };
      const updatedClient = { ...mockClient, ...updateDtoWithSameCRN };

      mockRepository.findOne
        .mockResolvedValueOnce(mockClient)
        .mockResolvedValueOnce(mockClient);
      mockRepository.save.mockResolvedValue(updatedClient);

      const result = await service.update(
        company_id,
        client_id,
        updateDtoWithSameCRN,
      );

      expect(result).toEqual(updatedClient);
    });

    it('should throw ClientUpdateFailedException if save fails', async () => {
      mockRepository.findOne.mockResolvedValue(mockClient);
      mockRepository.save.mockRejectedValue(new Error('Database error'));

      await expect(
        service.update(company_id, client_id, updateClientDto),
      ).rejects.toThrow(ClientUpdateFailedException);
    });
  });

  describe('remove', () => {
    const company_id = 1;
    const client_id = 1;

    it('should remove a client successfully', async () => {
      mockRepository.findOne.mockResolvedValue(mockClient);
      mockRepository.delete.mockResolvedValue({ affected: 1 });

      await service.remove(company_id, client_id);

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: client_id, company_id: company_id },
      });
      expect(mockRepository.delete).toHaveBeenCalledWith(client_id);
    });

    it('should throw ClientNotFoundExcepetion if client not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(company_id, client_id)).rejects.toThrow(
        ClientNotFoundExcepetion,
      );
      expect(mockRepository.delete).not.toHaveBeenCalled();
    });
  });
});
