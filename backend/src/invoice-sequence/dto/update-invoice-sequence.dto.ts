import { PartialType } from '@nestjs/swagger';
import { CreateInvoiceSequenceDto } from './create-invoice-sequence.dto';

export class UpdateInvoiceSequenceDto extends PartialType(CreateInvoiceSequenceDto) {}
