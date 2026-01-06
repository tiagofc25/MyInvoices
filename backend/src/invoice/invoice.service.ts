import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Invoice } from './entities/invoice.entity';

@Injectable()
export class InvoiceService {
  constructor(
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
  ) {}

  async getAllInvoices(): Promise<Invoice[]> {
    return this.invoiceRepository.find({
      relations: ['client'],
      order: { created_at: 'DESC' },
    });
  }

  async getInvoiceById(id: number): Promise<Invoice | null> {
    return this.invoiceRepository.findOne({
      where: { id },
      relations: ['client', 'company', 'invoice_articles'],
    });
  }

  async getInvoicesByCompanyId(companyId: number): Promise<Invoice[]> {
    return this.invoiceRepository.find({
      where: { company_id: companyId },
      relations: ['client'],
      order: { created_at: 'DESC' },
    });
  }
}
