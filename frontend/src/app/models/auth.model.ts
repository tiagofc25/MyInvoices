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
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordResponse {
  message: string;
}

