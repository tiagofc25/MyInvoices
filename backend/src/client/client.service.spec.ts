import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientService } from './client.service';
import { Client } from './entities/client.entity';
import { Invoice } from 'src/invoice/entities/invoice.entity';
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
  let clientRepository: Repository<Client>;
  let invoiceRepository: Repository<Invoice>;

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
    archived: false,
    created_at: new Date(),
    updated_at: new Date(),
    company: mockCompany,
    default_payment_method: null,
    invoices: [],
  } as unknown as Client;

  const mockInvoice: Invoice = {
    id: 1,
    company_id: 1,
    client_id: 1,
    invoice_number: 'FAC-2026-001',
    invoice_date: new Date(),
    due_date: new Date(),
    status: 'paid',
    subtotal_ht: 2500,
    total_tva: 500,
    total_ttc: 3000,
    currency: 'EUR',
  } as unknown as Invoice;

  const mockClientRepository = {
    findOne: jest.fn(),
    find: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };

  const mockInvoiceRepository = {
    find: jest.fn(),
    count: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClientService,
        {
          provide: getRepositoryToken(Client),
          useValue: mockClientRepository,
        },
        {
          provide: getRepositoryToken(Invoice),
          useValue: mockInvoiceRepository,
        },
      ],
    }).compile();

    service = module.get<ClientService>(ClientService);
    clientRepository = module.get<Repository<Client>>(
      getRepositoryToken(Client),
    );
    invoiceRepository = module.get<Repository<Invoice>>(
      getRepositoryToken(Invoice),
    );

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
      mockClientRepository.findOne.mockResolvedValue(null);
      mockClientRepository.create.mockReturnValue(mockClient);
      mockClientRepository.save.mockResolvedValue(mockClient);

      const result = await service.create(company_id, createClientDto);

      expect(result).toEqual(mockClient);
      expect(mockClientRepository.findOne).toHaveBeenCalledWith({
        where: {
          company_registration_number:
            createClientDto.company_registration_number,
          company_id: company_id,
        },
      });
      expect(mockClientRepository.create).toHaveBeenCalledWith({
        ...createClientDto,
        company_id,
      });
      expect(mockClientRepository.save).toHaveBeenCalled();
    });

    it('should throw ClientAlreadyExistException if client already exists', async () => {
      mockClientRepository.findOne.mockResolvedValue(mockClient);

      await expect(service.create(company_id, createClientDto)).rejects.toThrow(
        ClientAlreadyExistException,
      );
      expect(mockClientRepository.create).not.toHaveBeenCalled();
      expect(mockClientRepository.save).not.toHaveBeenCalled();
    });

    it('should throw ClientCreationFailedException if save fails', async () => {
      mockClientRepository.findOne.mockResolvedValue(null);
      mockClientRepository.create.mockReturnValue(mockClient);
      mockClientRepository.save.mockRejectedValue(new Error('Database error'));

      await expect(service.create(company_id, createClientDto)).rejects.toThrow(
        ClientCreationFailedException,
      );
    });
  });

  describe('findAll', () => {
    const company_id = 1;

    it('should return an array of clients', async () => {
      const clients = [mockClient];
      mockClientRepository.find.mockResolvedValue(clients);

      const result = await service.findAll(company_id);

      expect(result).toEqual(clients);
      expect(mockClientRepository.find).toHaveBeenCalledWith({
        where: { company_id: company_id },
      });
    });

    it('should return empty array if no clients found', async () => {
      mockClientRepository.find.mockResolvedValue([]);

      const result = await service.findAll(company_id);

      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    const company_id = 1;
    const client_id = 1;

    it('should return a client', async () => {
      mockClientRepository.findOne.mockResolvedValue(mockClient);

      const result = await service.findOne(company_id, client_id);

      expect(result).toEqual(mockClient);
      expect(mockClientRepository.findOne).toHaveBeenCalledWith({
        where: { id: client_id, company_id: company_id },
      });
    });

    it('should throw ClientNotFoundExcepetion if client not found', async () => {
      mockClientRepository.findOne.mockResolvedValue(null);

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
      mockClientRepository.findOne.mockResolvedValue(mockClient);
      mockClientRepository.save.mockResolvedValue(updatedClient);

      const result = await service.update(
        company_id,
        client_id,
        updateClientDto,
      );

      expect(result).toEqual(updatedClient);
      expect(mockClientRepository.save).toHaveBeenCalled();
    });

    it('should throw ClientNotFoundExcepetion if client not found', async () => {
      mockClientRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update(company_id, client_id, updateClientDto),
      ).rejects.toThrow(ClientNotFoundExcepetion);
    });

    it('should throw ClientAlreadyExistException if company registration number already exists for another client', async () => {
      const updateDtoWithCRN: UpdateClientDto = {
        company_registration_number: '99999999900001',
      };
      const existingClientWithCRN = { ...mockClient, id: 2 };

      mockClientRepository.findOne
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

      mockClientRepository.findOne
        .mockResolvedValueOnce(mockClient)
        .mockResolvedValueOnce(mockClient);
      mockClientRepository.save.mockResolvedValue(updatedClient);

      const result = await service.update(
        company_id,
        client_id,
        updateDtoWithSameCRN,
      );

      expect(result).toEqual(updatedClient);
    });

    it('should throw ClientUpdateFailedException if save fails', async () => {
      mockClientRepository.findOne.mockResolvedValue(mockClient);
      mockClientRepository.save.mockRejectedValue(new Error('Database error'));

      await expect(
        service.update(company_id, client_id, updateClientDto),
      ).rejects.toThrow(ClientUpdateFailedException);
    });
  });

  describe('remove', () => {
    const company_id = 1;
    const client_id = 1;

    it('should remove a client successfully when no invoices exist', async () => {
      mockClientRepository.findOne.mockResolvedValue(mockClient);
      mockInvoiceRepository.count.mockResolvedValue(0);
      mockClientRepository.delete.mockResolvedValue({ affected: 1 });

      await service.remove(company_id, client_id);

      expect(mockClientRepository.findOne).toHaveBeenCalledWith({
        where: { id: client_id, company_id: company_id },
      });
      expect(mockInvoiceRepository.count).toHaveBeenCalledWith({
        where: { client_id: client_id },
      });
      expect(mockClientRepository.delete).toHaveBeenCalledWith(client_id);
    });

    it('should throw ClientNotFoundExcepetion if client not found', async () => {
      mockClientRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(company_id, client_id)).rejects.toThrow(
        ClientNotFoundExcepetion,
      );
      expect(mockClientRepository.delete).not.toHaveBeenCalled();
    });
  });

  describe('archive', () => {
    const company_id = 1;
    const client_id = 1;

    it('should archive a client successfully', async () => {
      const archivedClient = { ...mockClient, archived: true };
      mockClientRepository.findOne.mockResolvedValue(mockClient);
      mockClientRepository.save.mockResolvedValue(archivedClient);

      const result = await service.archive(company_id, client_id);

      expect(result.archived).toBe(true);
      expect(mockClientRepository.save).toHaveBeenCalled();
    });

    it('should throw ClientNotFoundExcepetion if client not found', async () => {
      mockClientRepository.findOne.mockResolvedValue(null);

      await expect(service.archive(company_id, client_id)).rejects.toThrow(
        ClientNotFoundExcepetion,
      );
    });
  });

  describe('findInvoices', () => {
    const company_id = 1;
    const client_id = 1;

    it('should return all invoices for a client', async () => {
      const invoices = [mockInvoice];
      mockClientRepository.findOne.mockResolvedValue(mockClient);
      mockInvoiceRepository.find.mockResolvedValue(invoices);

      const result = await service.findInvoices(company_id, client_id);

      expect(result).toEqual(invoices);
      expect(mockInvoiceRepository.find).toHaveBeenCalledWith({
        where: { client_id: client_id, company_id: company_id },
        order: { created_at: 'DESC' },
      });
    });

    it('should throw ClientNotFoundExcepetion if client not found', async () => {
      mockClientRepository.findOne.mockResolvedValue(null);

      await expect(service.findInvoices(company_id, client_id)).rejects.toThrow(
        ClientNotFoundExcepetion,
      );
    });
  });

  describe('getBalance', () => {
    const company_id = 1;
    const client_id = 1;

    it('should return correct balance', async () => {
      const invoices = [
        { ...mockInvoice, status: 'paid', total_ttc: 3000 },
        { ...mockInvoice, id: 2, status: 'sent', total_ttc: 4800 },
        { ...mockInvoice, id: 3, status: 'draft', total_ttc: 1800 },
      ];
      mockClientRepository.findOne.mockResolvedValue(mockClient);
      mockInvoiceRepository.find.mockResolvedValue(invoices);

      const result = await service.getBalance(company_id, client_id);

      expect(result.total_due).toBe(9600);
      expect(result.total_paid).toBe(3000);
      expect(result.balance).toBe(6600);
    });

    it('should exclude cancelled invoices', async () => {
      const invoices = [
        { ...mockInvoice, status: 'paid', total_ttc: 3000 },
        { ...mockInvoice, id: 2, status: 'cancelled', total_ttc: 5000 },
      ];
      mockClientRepository.findOne.mockResolvedValue(mockClient);
      mockInvoiceRepository.find.mockResolvedValue(invoices);

      const result = await service.getBalance(company_id, client_id);

      expect(result.total_due).toBe(3000);
      expect(result.total_paid).toBe(3000);
      expect(result.balance).toBe(0);
    });

    it('should throw ClientNotFoundExcepetion if client not found', async () => {
      mockClientRepository.findOne.mockResolvedValue(null);

      await expect(service.getBalance(company_id, client_id)).rejects.toThrow(
        ClientNotFoundExcepetion,
      );
    });
  });
});
