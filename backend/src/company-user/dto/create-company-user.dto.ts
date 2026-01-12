import { IsEmail, IsEnum, IsNotEmpty } from 'class-validator';
import { CompanyUserRole } from '../enums/company-user-role.enum';

export class CreateCompanyUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsEnum(CompanyUserRole)
  @IsNotEmpty()
  role: CompanyUserRole;
}

