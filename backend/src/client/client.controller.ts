import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { ClientService } from './client.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { UseGuards } from '@nestjs/common';

@Controller('company/:company_id/clients')
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  @UseGuards(AuthGuard)
  @Post()
  create(
    @Param('company_id', ParseIntPipe) company_id: number,
    @Body() createClientDto: CreateClientDto,
  ) {
    return this.clientService.create(company_id, createClientDto);
  }

  @Get()
  findAll(@Param('company_id', ParseIntPipe) company_id: number) {
    return this.clientService.findAll(company_id);
  }

  @Patch(':client_id/archive')
  archive(
    @Param('company_id', ParseIntPipe) company_id: number,
    @Param('client_id', ParseIntPipe) client_id: number,
  ) {
    return this.clientService.archive(company_id, client_id);
  }

  @Patch(':client_id/unarchive')
  unarchive(
    @Param('company_id', ParseIntPipe) company_id: number,
    @Param('client_id', ParseIntPipe) client_id: number,
  ) {
    return this.clientService.unarchive(company_id, client_id);
  }

  @Get(':client_id/invoices')
  findInvoices(
    @Param('company_id', ParseIntPipe) company_id: number,
    @Param('client_id', ParseIntPipe) client_id: number,
  ) {
    return this.clientService.findInvoices(company_id, client_id);
  }

  @Get(':client_id/balance')
  getBalance(
    @Param('company_id', ParseIntPipe) company_id: number,
    @Param('client_id', ParseIntPipe) client_id: number,
  ) {
    return this.clientService.getBalance(company_id, client_id);
  }

  @Get(':client_id')
  findOne(
    @Param('company_id', ParseIntPipe) company_id: number,
    @Param('client_id', ParseIntPipe) client_id: number,
  ) {
    return this.clientService.findOne(company_id, client_id);
  }

  @Patch(':client_id')
  update(
    @Param('company_id', ParseIntPipe) company_id: number,
    @Param('client_id', ParseIntPipe) client_id: number,
    @Body() updateClientDto: UpdateClientDto,
  ) {
    return this.clientService.update(company_id, client_id, updateClientDto);
  }

  @Delete(':client_id')
  remove(
    @Param('company_id', ParseIntPipe) company_id: number,
    @Param('client_id', ParseIntPipe) client_id: number,
  ) {
    return this.clientService.remove(company_id, client_id);
  }
}
