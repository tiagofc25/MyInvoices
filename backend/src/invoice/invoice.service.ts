import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, EntityManager } from 'typeorm';
import { Invoice } from './entities/invoice.entity';
import { InvoiceArticle } from '../invoice-article/entities/invoice-article.entity';
import { InvoiceSequence } from '../invoice-sequence/entities/invoice-sequence.entity';
import { CreateInvoiceDto, CreateInvoiceItemDto } from './dto/create-invoice.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';

@Injectable()
export class InvoiceService {
  constructor(
    @InjectRepository(Invoice)
    private invoiceRepository: Repository<Invoice>,
    @InjectRepository(InvoiceArticle)
    private invoiceArticleRepository: Repository<InvoiceArticle>,
    @InjectRepository(InvoiceSequence)
    private invoiceSequenceRepository: Repository<InvoiceSequence>,
    private dataSource: DataSource,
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
      relations: ['client', 'company', 'invoice_articles', 'invoice_articles.article'],
    });
  }

  async getInvoicesByCompanyId(companyId: number): Promise<Invoice[]> {
    return this.invoiceRepository.find({
      where: { company_id: companyId },
      relations: ['client'],
      order: { created_at: 'DESC' },
    });
  }

  /**
   * Create a new invoice (draft by default)
   */
  async createInvoice(companyId: number, createInvoiceDto: CreateInvoiceDto): Promise<Invoice> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Calculate totals from items
      const { subtotal_ht, total_tva, total_ttc } = this.calculateTotals(createInvoiceDto.items || []);

      // Create invoice using query builder to avoid type issues
      const insertResult = await queryRunner.manager
        .createQueryBuilder()
        .insert()
        .into(Invoice)
        .values({
          company_id: companyId,
          client_id: createInvoiceDto.client_id,
          invoice_date: new Date(createInvoiceDto.invoice_date),
          due_date: createInvoiceDto.due_date ? new Date(createInvoiceDto.due_date) : undefined,
          status: 'draft',
          subtotal_ht,
          total_tva,
          total_ttc,
          currency: createInvoiceDto.currency || 'EUR',
          payment_method_id: createInvoiceDto.payment_method_id,
          payment_conditions: createInvoiceDto.payment_conditions,
          notes: createInvoiceDto.notes,
        } as any)
        .execute();

      const invoiceId = insertResult.identifiers[0].id;

      // Create invoice items
      if (createInvoiceDto.items && createInvoiceDto.items.length > 0) {
        await this.createInvoiceItems(queryRunner.manager, invoiceId, createInvoiceDto.items);
      }

      await queryRunner.commitTransaction();

      const result = await this.getInvoiceById(invoiceId);
      if (!result) {
        throw new NotFoundException('Invoice not found after creation');
      }
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Update an existing invoice (only draft status)
   */
  async updateInvoice(id: number, companyId: number, updateInvoiceDto: UpdateInvoiceDto): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id, company_id: companyId },
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    if (invoice.status !== 'draft' && updateInvoiceDto.status === undefined) {
      throw new BadRequestException('Only draft invoices can be modified');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Calculate totals if items provided
      if (updateInvoiceDto.items) {
        const { subtotal_ht, total_tva, total_ttc } = this.calculateTotals(updateInvoiceDto.items);
        invoice.subtotal_ht = subtotal_ht;
        invoice.total_tva = total_tva;
        invoice.total_ttc = total_ttc;

        // Delete existing items and create new ones
        await queryRunner.manager.delete(InvoiceArticle, { invoice_id: id });
        await this.createInvoiceItems(queryRunner.manager, id, updateInvoiceDto.items);
      }

      // Update other fields
      if (updateInvoiceDto.client_id) invoice.client_id = updateInvoiceDto.client_id;
      if (updateInvoiceDto.invoice_date) invoice.invoice_date = new Date(updateInvoiceDto.invoice_date);
      if (updateInvoiceDto.due_date) invoice.due_date = new Date(updateInvoiceDto.due_date);
      if (updateInvoiceDto.currency) invoice.currency = updateInvoiceDto.currency;
      if (updateInvoiceDto.payment_method_id !== undefined) invoice.payment_method_id = updateInvoiceDto.payment_method_id;
      if (updateInvoiceDto.payment_conditions !== undefined) invoice.payment_conditions = updateInvoiceDto.payment_conditions;
      if (updateInvoiceDto.notes !== undefined) invoice.notes = updateInvoiceDto.notes;
      if (updateInvoiceDto.status) invoice.status = updateInvoiceDto.status as any;

      await queryRunner.manager.save(invoice);
      await queryRunner.commitTransaction();

      const result = await this.getInvoiceById(id);
      if (!result) {
        throw new NotFoundException(`Invoice with ID ${id} not found`);
      }
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Delete an invoice (only draft status)
   */
  async deleteInvoice(id: number, companyId: number): Promise<void> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id, company_id: companyId },
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    if (invoice.status !== 'draft') {
      throw new BadRequestException('Only draft invoices can be deleted');
    }

    // Delete items first
    await this.invoiceArticleRepository.delete({ invoice_id: id });
    await this.invoiceRepository.delete(id);
  }

  /**
   * Finalize an invoice - assigns invoice number and changes status
   */
  async finalizeInvoice(id: number, companyId: number): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id, company_id: companyId },
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    if (invoice.status !== 'draft') {
      throw new BadRequestException('Only draft invoices can be finalized');
    }

    // Generate invoice number
    const invoiceNumber = await this.generateInvoiceNumber(companyId);
    
    invoice.invoice_number = invoiceNumber;
    invoice.status = 'sent' as any; // finalized = sent in the entity

    await this.invoiceRepository.save(invoice);

    const result = await this.getInvoiceById(id);
    if (!result) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }
    return result;
  }

  /**
   * Mark invoice as sent
   */
  async markAsSent(id: number, companyId: number): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id, company_id: companyId },
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    if (invoice.status === 'draft') {
      throw new BadRequestException('Invoice must be finalized before sending');
    }

    invoice.status = 'sent';
    await this.invoiceRepository.save(invoice);

    const result = await this.getInvoiceById(id);
    if (!result) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }
    return result;
  }

  /**
   * Mark invoice as paid
   */
  async markAsPaid(id: number, companyId: number): Promise<Invoice> {
    const invoice = await this.invoiceRepository.findOne({
      where: { id, company_id: companyId },
    });

    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    invoice.status = 'paid';
    invoice.paid_at = new Date();
    await this.invoiceRepository.save(invoice);

    const result = await this.getInvoiceById(id);
    if (!result) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }
    return result;
  }

  /**
   * Duplicate an invoice (creates a new draft)
   */
  async duplicateInvoice(id: number, companyId: number): Promise<Invoice> {
    const originalInvoice = await this.invoiceRepository.findOne({
      where: { id, company_id: companyId },
      relations: ['invoice_articles', 'invoice_articles.article'],
    });

    if (!originalInvoice) {
      throw new NotFoundException(`Invoice with ID ${id} not found`);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Calculate due date offset
      let newDueDate: Date | undefined;
      if (originalInvoice.due_date && originalInvoice.invoice_date) {
        const offset = originalInvoice.due_date.getTime() - originalInvoice.invoice_date.getTime();
        newDueDate = new Date(Date.now() + offset);
      }

      // Create new invoice as draft using query builder
      const insertResult = await queryRunner.manager
        .createQueryBuilder()
        .insert()
        .into(Invoice)
        .values({
          company_id: companyId,
          client_id: originalInvoice.client_id,
          invoice_date: new Date(),
          due_date: newDueDate,
          status: 'draft',
          subtotal_ht: originalInvoice.subtotal_ht,
          total_tva: originalInvoice.total_tva,
          total_ttc: originalInvoice.total_ttc,
          currency: originalInvoice.currency,
          payment_method_id: originalInvoice.payment_method_id,
          payment_conditions: originalInvoice.payment_conditions,
          notes: originalInvoice.notes,
        } as any)
        .execute();

      const newInvoiceId = insertResult.identifiers[0].id;

      // Duplicate items
      if (originalInvoice.invoice_articles && originalInvoice.invoice_articles.length > 0) {
        for (const item of originalInvoice.invoice_articles) {
          await queryRunner.manager
            .createQueryBuilder()
            .insert()
            .into(InvoiceArticle)
            .values({
              invoice_id: newInvoiceId,
              article_id: item.article_id || null,
              description: item.description,
              quantity: item.quantity,
              unit_price_ht: item.unit_price_ht,
              tva_rate: item.tva_rate,
              unit: item.unit || null,
            } as any)
            .execute();
        }
      }

      await queryRunner.commitTransaction();

      const result = await this.getInvoiceById(newInvoiceId);
      if (!result) {
        throw new NotFoundException('Invoice not found after duplication');
      }
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Generate sequential invoice number
   */
  private async generateInvoiceNumber(companyId: number): Promise<string> {
    const currentYear = new Date().getFullYear();

    let sequence = await this.invoiceSequenceRepository.findOne({
      where: { company_id: companyId, year: currentYear },
    });

    if (!sequence) {
      // Create new sequence for this year
      const newSequence = new InvoiceSequence();
      newSequence.company_id = companyId;
      newSequence.year = currentYear;
      newSequence.prefix = 'FAC';
      newSequence.last_number = 0;
      newSequence.format = '{PREFIX}-{YEAR}-{NUMBER}';
      sequence = await this.invoiceSequenceRepository.save(newSequence);
    }

    sequence.last_number += 1;
    await this.invoiceSequenceRepository.save(sequence);

    // Generate number based on format
    const paddedNumber = sequence.last_number.toString().padStart(5, '0');
    return `${sequence.prefix || 'FAC'}-${currentYear}-${paddedNumber}`;
  }

  /**
   * Calculate totals from items
   */
  private calculateTotals(items: CreateInvoiceItemDto[]): { subtotal_ht: number; total_tva: number; total_ttc: number } {
    let subtotal_ht = 0;
    let total_tva = 0;

    for (const item of items) {
      const lineHT = item.quantity * item.unit_price_ht;
      const lineTVA = lineHT * (item.tva_rate / 100);
      subtotal_ht += lineHT;
      total_tva += lineTVA;
    }

    return {
      subtotal_ht: Math.round(subtotal_ht * 100) / 100,
      total_tva: Math.round(total_tva * 100) / 100,
      total_ttc: Math.round((subtotal_ht + total_tva) * 100) / 100,
    };
  }

  /**
   * Create invoice items
   */
  private async createInvoiceItems(manager: EntityManager, invoiceId: number, items: CreateInvoiceItemDto[]): Promise<void> {
    for (const item of items) {
      await manager
        .createQueryBuilder()
        .insert()
        .into(InvoiceArticle)
        .values({
          invoice_id: invoiceId,
          article_id: item.article_id || null,
          description: item.description,
          quantity: item.quantity,
          unit_price_ht: item.unit_price_ht,
          tva_rate: item.tva_rate,
          unit: item.unit || null,
        } as any)
        .execute();
    }
  }
}
