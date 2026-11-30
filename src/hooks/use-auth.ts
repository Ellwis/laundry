'use client';

import { createContext, useContext } from 'react';
import type { AuthUser, RequestOtpInput, VerifyOtpInput } from '@/types/auth';

export interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  requestOtp: (input: RequestOtpInput) => Promise<{ success: true; expiresIn: number; devCode?: string }>;
  verifyOtp: (input: VerifyOtpInput) => Promise<{ user: AuthUser }>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth باید داخل AuthProvider استفاده شود.');
  }
  return context;
};
