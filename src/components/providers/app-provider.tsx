'use client';

import { startTransition, useEffect, useEffectEvent, useState } from 'react';
import type { ReactNode } from 'react';
import { ThemeProvider } from '@/components/theme/theme-provider';
import { AuthContext } from '@/hooks/use-auth';
import { authService } from '@/services/auth.service';
import type { AuthUser, RequestOtpInput, VerifyOtpInput } from '@/types/auth';

export function AppProvider({ children }: { readonly children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useEffectEvent(async () => {
    try {
      const nextUser = await authService.getCurrentUser();
      startTransition(() => {
        setUser(nextUser);
        setIsLoading(false);
      });
    } catch {
      startTransition(() => {
        setUser(null);
        setIsLoading(false);
      });
    }
  });

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const requestOtp = async (input: RequestOtpInput) => authService.requestOtp(input);

  const verifyOtp = async (input: VerifyOtpInput) => {
    const response = await authService.verifyOtp(input);
    startTransition(() => {
      setUser(response.user);
    });
    return response;
  };

  const logout = async () => {
    await authService.logout();
    startTransition(() => {
      setUser(null);
    });
  };

  return (
    <ThemeProvider>
      <AuthContext.Provider value={{ user, isLoading, requestOtp, verifyOtp, logout, refresh }}>
        {children}
      </AuthContext.Provider>
    </ThemeProvider>
  );
}
