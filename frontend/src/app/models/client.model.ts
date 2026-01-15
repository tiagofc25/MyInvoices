export interface Client {
  id: string;
  company_id: number;
  name: string;
  company_registration_number: string;
  tva_number?: string | null;
  street_number?: string | null;
  street?: string | null;
  postal_code?: string | null;
  city?: string | null;
  country?: string | null;
  email?: string | null;
  phone_number?: string | null;
  logo_url?: string | null;
  activity_category?: string | null;
  default_payment_terms?: number | null;
  default_payment_method_id?: number | null;
  archived: boolean;
  notes?: string | null;
  created_at?: Date;
  updated_at?: Date;
}
