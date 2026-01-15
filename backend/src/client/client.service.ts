import { Injectable } from '@nestjs/common';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { Repository } from 'typeorm';
import { Client } from './entities/client.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Invoice } from 'src/invoice/entities/invoice.entity';
import {
  ClientAlreadyExistException,
  ClientNotFoundExcepetion,
  ClientCreationFailedException,
  ClientUpdateFailedException,
  ClientHasInvoicesException,
} from './exceptions/client.exceptions';

@Injectable()
export class ClientService {
  constructor(
    @InjectRepository(Client)
    private clientRepository: Repository<Client>,
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
  ) {}

  async create(
    company_id: number,
    createClientDto: CreateClientDto,
  ): Promise<Client> {
    const existingClient = await this.clientRepository.findOne({
      where: {
        company_registration_number:
          createClientDto.company_registration_number,
        company_id: company_id,
      },
    });

    if (existingClient) {
      throw new ClientAlreadyExistException(
        createClientDto.company_registration_number,
      );
    }

    try {
      const client = this.clientRepository.create({
        ...createClientDto,
        company_id,
      });
      return await this.clientRepository.save(client);
    } catch (error) {
      throw new ClientCreationFailedException();
    }
  }

  async findAll(company_id: number): Promise<Client[]> {
    const clients = await this.clientRepository.find({
      where: { company_id: company_id },
    });

    return clients;
  }

  async findOne(company_id: number, client_id: number): Promise<Client> {
    const client = await this.clientRepository.findOne({
      where: { id: client_id, company_id: company_id },
    });
    if (!client) {
      throw new ClientNotFoundExcepetion(client_id);
    }

    return client;
  }

  async update(
    company_id: number,
    client_id: number,
    updateClientDto: UpdateClientDto,
  ): Promise<Client> {
    const client = await this.findOne(company_id, client_id);

    if (updateClientDto.company_registration_number) {
      const clientCRNExist = await this.clientRepository.findOne({
        where: {
          company_registration_number:
            updateClientDto.company_registration_number,
          company_id: company_id,
        },
      });

      if (clientCRNExist && clientCRNExist.id !== client_id) {
        throw new ClientAlreadyExistException(
          updateClientDto.company_registration_number,
        );
      }
    }

    try {
      Object.assign(client, updateClientDto);
      return await this.clientRepository.save(client);
    } catch (error) {
      throw new ClientUpdateFailedException(client_id);
    }
  }

  async archive(company_id: number, client_id: number): Promise<Client> {
    const client = await this.findOne(company_id, client_id);
    client.archived = true;
    return await this.clientRepository.save(client);
  }

  async unarchive(company_id: number, client_id: number): Promise<Client> {
    const client = await this.findOne(company_id, client_id);
    client.archived = false;
    return await this.clientRepository.save(client);
  }

  async findInvoices(
    company_id: number,
    client_id: number,
  ): Promise<Invoice[]> {
    await this.findOne(company_id, client_id);

    return await this.invoiceRepository.find({
      where: {
        client_id: client_id,
        company_id: company_id,
      },
      order: {
        created_at: 'DESC',
      },
    });
  }

  async getBalance(
    company_id: number,
    client_id: number,
  ): Promise<{ total_due: number; total_paid: number; balance: number }> {
    await this.findOne(company_id, client_id);

    const invoices = await this.invoiceRepository.find({
      where: {
        client_id: client_id,
        company_id: company_id,
      },
    });

    let total_due = 0;
    let total_paid = 0;

    for (const invoice of invoices) {
      const amount = Number(invoice.total_ttc) || 0;

      if (invoice.status === 'cancelled') {
        continue;
      }

      total_due += amount;

      if (invoice.status === 'paid') {
        total_paid += amount;
      }
    }

    const balance = total_due - total_paid;

    return {
      total_due,
      total_paid,
      balance,
    };
  }

  async remove(company_id: number, client_id: number): Promise<void> {
    await this.findOne(company_id, client_id);

    const invoicesCount = await this.invoiceRepository.count({
      where: { client_id: client_id },
    });

    if (invoicesCount > 0) {
      throw new ClientHasInvoicesException(client_id);
    }

    await this.clientRepository.delete(client_id);
  }
}
