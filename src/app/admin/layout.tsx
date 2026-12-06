import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { AdminNavigation } from '@/components/admin/admin-navigation';
import { getSessionUser } from '@/lib/server/auth';

export default async function AdminLayout({ children }: { readonly children: ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/admin');
  if (user.role !== 'ADMIN') redirect('/dashboard');

  return <><AdminNavigation />{children}</>;
}
