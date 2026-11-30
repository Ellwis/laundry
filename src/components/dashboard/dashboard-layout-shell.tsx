'use client';

import type { ReactNode } from 'react';
import { AuthGuard } from '@/components/auth/auth-guard';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';

export function DashboardLayoutShell({ children, mode }: { readonly children: ReactNode; readonly mode: 'user' | 'admin' }) {
  return (
    // <AuthGuard allowedRole={mode === 'admin' ? 'ADMIN' : 'USER'}>
      <DashboardShell mode={mode}>{children}</DashboardShell>
    // </AuthGuard>
  );
}
