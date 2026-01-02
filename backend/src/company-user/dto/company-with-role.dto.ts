import { CompanyUserRole } from '../enums/company-user-role.enum';
import { CompanyStatus } from 'src/company/enums/company-status.enum';

/**
 * DTO représentant une entreprise avec le rôle de l'utilisateur intégré
 */
export class CompanyWithRoleDto {
  id: number;
  name: string;
  legal_form?: string;
  capital?: number;
  siret: string;
  rcs_city?: string;
  rcs?: string;
  tva_intracom?: string;
  street_number?: string;
  rm?: string;
  street?: string;
  postal_code?: string;
  city?: string;
  country?: string;
  email?: string;
  phone_number?: string;
  logo_url?: string;
  activity_category?: string;
  status?: CompanyStatus;
  created_at?: Date;
  updated_at?: Date;
  role: CompanyUserRole;
}

