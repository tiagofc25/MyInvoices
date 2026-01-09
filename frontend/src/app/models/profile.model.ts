export interface Profile {
  id: number;
  user_id: number;
  first_name?: string;
  last_name?: string;
  phone?: string;
  company_role?: string;
  hire_date?: string;
  profile_picture?: string;
  professional_email?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface UpdateProfileDto {
  first_name?: string;
  last_name?: string;
  phone?: string;
  company_role?: string;
  hire_date?: string;
  profile_picture?: string;
  professional_email?: string;
}

