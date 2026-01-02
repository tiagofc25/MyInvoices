import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  Matches,
  IsNotEmpty,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO pour les informations minimales de l'entreprise lors de l'onboarding
 * Seul le nom est requis, les autres informations seront complétées plus tard
 */
export class OnboardingCompanyDto {
  @IsNotEmpty({ message: "Le nom de l'entreprise est requis" })
  @IsString()
  @MinLength(2, { message: "Le nom de l'entreprise doit contenir au moins 2 caractères" })
  @MaxLength(255, { message: "Le nom de l'entreprise ne peut pas dépasser 255 caractères" })
  name: string;
}

/**
 * DTO pour les informations de l'utilisateur lors de l'onboarding
 * Email et mot de passe sont requis pour créer le compte admin
 */
export class OnboardingUserDto {
  @IsNotEmpty({ message: "L'email est requis" })
  @IsEmail({}, { message: 'Email invalide' })
  email: string;

  @IsNotEmpty({ message: 'Le mot de passe est requis' })
  @IsString()
  @MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères' })
  @MaxLength(20, { message: 'Le mot de passe doit contenir au plus 20 caractères' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message: 'Le mot de passe doit contenir une majuscule, une minuscule, un chiffre et un caractère spécial',
  })
  password: string;
}

/**
 * DTO principal pour l'onboarding
 * Combine les informations de l'entreprise et de l'utilisateur admin
 * 
 * @example
 * {
 *   "company": { "name": "Ma Super Entreprise" },
 *   "user": { "email": "admin@example.com", "password": "SecurePass1!" }
 * }
 */
export class OnboardingDto {
  @ValidateNested()
  @Type(() => OnboardingCompanyDto)
  @IsNotEmpty({ message: "Les informations de l'entreprise sont requises" })
  company: OnboardingCompanyDto;

  @ValidateNested()
  @Type(() => OnboardingUserDto)
  @IsNotEmpty({ message: "Les informations de l'utilisateur sont requises" })
  user: OnboardingUserDto;
}

