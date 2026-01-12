export class UserWithProfileDto {
  id: number;
  email: string;
  is_active: boolean;
  userrole_id: number | null;
  profile: {
    first_name: string | null;
    last_name: string | null;
    phone: string | null;
    company_role: string | null;
    hire_date: Date | null;
    profile_picture: string | null;
    professional_email: string | null;
  } | null;
  created_at: Date;
  updated_at: Date;
}

