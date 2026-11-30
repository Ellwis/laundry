import type { UserRole } from './user';

export interface AuthUser {
  id: string;
  phone: string;
  role: UserRole;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  businessName: string | null;
  createdAt: string;
}

export interface RequestOtpInput {
  phone: string;
}

export interface RequestOtpResponse {
  success: true;
  expiresIn: number;
  devCode?: string;
}

export interface VerifyOtpInput {
  phone: string;
  code: string;
}

export interface VerifyOtpResponse {
  user: AuthUser;
}
