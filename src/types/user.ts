export type UserRole = 'CUSTOMER' | 'USER' | 'ADMIN';

export interface UserProfile {
  id: string;
  phone: string;
  role: UserRole;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  businessName: string | null;
  createdAt: string;
}

export interface UpdateProfileInput {
  firstName: string;
  lastName: string;
  email: string;
  businessName: string;
}

export interface AdminUserSummary extends UserProfile {
  orderCount: number;
}
