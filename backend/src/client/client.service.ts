import { Injectable } from '@nestjs/common';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { Repository } from 'typeorm';
import { Client } from './entities/client.entity';
import { InjectRepository } from '@nestjs/typeorm';
import {
  ClientAlreadyExistException,
  ClientNotFoundExcepetion,
  ClientCreationFailedException,
  ClientUpdateFailedException,
} from './exceptions/client.exceptions';

@Injectable()
export class ClientService {
  constructor(
    @InjectRepository(Client)
    private clientRepository: Repository<Client>,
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

  async remove(company_id: number, client_id: number): Promise<void> {
    await this.findOne(company_id, client_id);
    await this.clientRepository.delete(client_id);
  }
}
