export type CompanyUserRole = 'admin' | 'member' | 'viewer';

export interface Company {
  id?: number;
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
  status?: 'onboarding_pending' | 'active' | 'suspended' | 'inactive';
  created_at?: Date;
  updated_at?: Date;
  role?: CompanyUserRole;
}

export interface OnboardingStep {
  step: number;
  title: string;
  icon: string;
  completed: boolean;
}
