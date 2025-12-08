import { Injectable } from '@nestjs/common';
import { CreateInvoiceSequenceDto } from './dto/create-invoice-sequence.dto';
import { UpdateInvoiceSequenceDto } from './dto/update-invoice-sequence.dto';

@Injectable()
export class InvoiceSequenceService {
  create(createInvoiceSequenceDto: CreateInvoiceSequenceDto) {
    return 'This action adds a new invoiceSequence';
  }

  findAll() {
    return `This action returns all invoiceSequence`;
  }

  findOne(id: number) {
    return `This action returns a #${id} invoiceSequence`;
  }

  update(id: number, updateInvoiceSequenceDto: UpdateInvoiceSequenceDto) {
    return `This action updates a #${id} invoiceSequence`;
  }

  remove(id: number) {
    return `This action removes a #${id} invoiceSequence`;
  }
}
