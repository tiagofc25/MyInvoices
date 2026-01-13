import {
  IsString,
  IsEmail,
  IsOptional,
  IsInt,
  IsUrl,
  MaxLength,
  Min,
  IsNotEmpty,
} from 'class-validator';

export class CreateClientDto {
  @IsString()
  @IsNotEmpty({ message: 'Name is required' })
  @MaxLength(255)
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'Company registration number is required' })
  @MaxLength(255)
  company_registration_number: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  tva_number?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  street_number?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  street?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  postal_code?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  country?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  phone_number?: string;

  @IsOptional()
  @IsUrl()
  logo_url?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  activity_category?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  default_payment_terms?: number;

  @IsOptional()
  @IsInt()
  default_payment_method_id?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}
