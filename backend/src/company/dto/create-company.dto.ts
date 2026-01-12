import {
  IsEmail,
  IsUrl,
  MaxLength,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsString,
  Matches,
  Length,
  IsOptional,
  ValidateIf,
} from 'class-validator';
import { Type } from 'class-transformer';

export enum LegalForm {
  SASU = 'SASU',
  SAS = 'SAS',
  SARL = 'SARL',
  SA = 'SA',
  EURL = 'EURL',
  EI = 'EI',
  MICRO = 'MICRO',
  AUTO_ENTREPRENEUR = 'auto-entrepreneur',
  SASU_LOWER = 'sasu',
  SAS_LOWER = 'sas',
  SARL_LOWER = 'sarl',
  SA_LOWER = 'sa',
  EURL_LOWER = 'eurl',
  AUTRE = 'autre',
}

export class CreateCompanyDto {
  @IsNotEmpty({ message: 'Name is required' })
  @IsString()
  @MaxLength(255)
  name: string;

  @IsNotEmpty({ message: 'Legal form is required' })
  @IsString()
  @IsEnum(LegalForm)
  legal_form: LegalForm;

  @IsNotEmpty({ message: 'siret is required' })
  @IsString()
  @Length(14, 14, { message: 'Siret must contain exactly 14 digits' })
  @Matches(/^\d{14}$/, { message: 'Siret must contain only numbers' })
  siret: string;

  @IsNumber({}, { message: 'Capital must be a number' })
  @IsOptional()
  @Type(() => Number)
  capital?: number;

  @IsOptional()
  @IsString()
  rcs_city?: string;

  @IsOptional()
  @IsString()
  rcs?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  tva_intracom?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  street_number?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  rm?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  street?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  postal_code?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  city?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsNotEmpty({ message: 'email is required' })
  @IsEmail({}, { message: 'Email must be a valid email' })
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  @Matches(/^(\+33|0)[1-9](\d{2}){4}$/, {
    message: 'Phone number must be a valid phone number',
  })
  phone_number?: string;

  @IsOptional()
  @IsString()
  @ValidateIf((o) => o.logo_url !== '' && o.logo_url !== null && o.logo_url !== undefined)
  @IsUrl({}, { message: 'URL du logo invalide' })
  logo_url?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  activity_category?: string;
}
