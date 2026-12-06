'use client';

import type { ReactNode } from 'react';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';

export function DashboardLayoutShell({ children, mode }: { readonly children: ReactNode; readonly mode: 'user' | 'admin' }) {
  return <DashboardShell mode={mode}>{children}</DashboardShell>;
}
