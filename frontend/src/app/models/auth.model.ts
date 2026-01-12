export interface SignInDto {
  email: string;
  password: string;
}

export interface SignUpDto {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface AuthTokens {
  access_token: string;
}

export interface RefreshTokenResponse {
  access_token: string;
}

export interface LogoutResponse {
  message: string;
}

export interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  isAdmin?: boolean;
  profile?: {
    first_name: string | null;
    last_name: string | null;
    phone: string | null;
    company_role: string | null;
    hire_date: Date | null;
    profile_picture: string | null;
    professional_email: string | null;
  } | null;
  currentCompanyRole?: 'admin' | 'member' | 'viewer' | null;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordResponse {
  message: string;
}

export interface ActivateAccountDto {
  token: string;
  password: string;
}

export interface VerifyTokenResponse {
  valid: boolean;
  message?: string;
}

