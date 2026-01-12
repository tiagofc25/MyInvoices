import { PartialType } from '@nestjs/swagger';
import { CreateInvoiceDto } from './create-invoice.dto';
import { IsOptional, IsString, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export type InvoiceStatusType = 'draft' | 'finalized' | 'sent' | 'paid' | 'overdue' | 'cancelled';

export class UpdateInvoiceDto extends PartialType(CreateInvoiceDto) {
  @ApiPropertyOptional({ description: 'Invoice status', enum: ['draft', 'finalized', 'sent', 'paid', 'overdue', 'cancelled'] })
  @IsOptional()
  @IsString()
  status?: InvoiceStatusType;
}
