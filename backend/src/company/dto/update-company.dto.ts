import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateCompanyDto } from './create-company.dto';
import { IsEnum, IsOptional } from 'class-validator';
import { CompanyStatus } from '../enums/company-status.enum';

export class UpdateCompanyDto extends OmitType(PartialType(CreateCompanyDto), ['siret'] as const) {
  @IsOptional()
  @IsEnum(CompanyStatus, { message: 'Status must be a valid company status' })
  status?: CompanyStatus;
}
