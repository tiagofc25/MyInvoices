import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNumber,
  IsString,
  IsOptional,
  IsDateString,
  IsArray,
  ValidateNested,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateInvoiceItemDto {
  @ApiPropertyOptional({ description: 'ID of existing article' })
  @IsOptional()
  @IsNumber()
  article_id?: number;

  @ApiProperty({ description: 'Item description' })
  @IsString()
  description: string;

  @ApiProperty({ description: 'Quantity' })
  @IsNumber()
  @Min(0)
  quantity: number;

  @ApiProperty({ description: 'Unit price HT' })
  @IsNumber()
  @Min(0)
  unit_price_ht: number;

  @ApiProperty({ description: 'TVA rate in percentage' })
  @IsNumber()
  @Min(0)
  tva_rate: number;

  @ApiPropertyOptional({ description: 'Unit (hour, day, piece, etc.)' })
  @IsOptional()
  @IsString()
  unit?: string;
}

export class CreateInvoiceDto {
  @ApiProperty({ description: 'Client ID' })
  @IsNumber()
  client_id: number;

  @ApiProperty({ description: 'Invoice date (YYYY-MM-DD)' })
  @IsDateString()
  invoice_date: string;

  @ApiPropertyOptional({ description: 'Due date (YYYY-MM-DD)' })
  @IsOptional()
  @IsDateString()
  due_date?: string;

  @ApiPropertyOptional({ description: 'Currency code', default: 'EUR' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ description: 'Payment method ID' })
  @IsOptional()
  @IsNumber()
  payment_method_id?: number;

  @ApiPropertyOptional({ description: 'Payment conditions text' })
  @IsOptional()
  @IsString()
  payment_conditions?: string;

  @ApiPropertyOptional({ description: 'Additional notes' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ description: 'Invoice items/lines', type: [CreateInvoiceItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateInvoiceItemDto)
  items?: CreateInvoiceItemDto[];
}
