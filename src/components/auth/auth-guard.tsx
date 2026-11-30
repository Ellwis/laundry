'use client';

import type { ReactNode } from 'react';

interface Props {
  readonly children: ReactNode;
  readonly allowedRole: 'USER' | 'ADMIN';
}

export function AuthGuard({ children }: Props) {
  return <>{children}</>;
}
