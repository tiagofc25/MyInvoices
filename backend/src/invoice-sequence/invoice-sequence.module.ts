import { Module } from '@nestjs/common';
import { InvoiceSequenceService } from './invoice-sequence.service';
import { InvoiceSequenceController } from './invoice-sequence.controller';

@Module({
  controllers: [InvoiceSequenceController],
  providers: [InvoiceSequenceService],
})
export class InvoiceSequenceModule {}
