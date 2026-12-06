export type AppRole = 'ADMIN' | 'CUSTOMER' | 'USER' | string;

export function getAccountHomePath(role: AppRole): '/admin' | '/dashboard' {
  return role === 'ADMIN' ? '/admin' : '/dashboard';
}

export function getPostLoginPath(role: AppRole, nextPath?: string | null): string {
  const fallback = getAccountHomePath(role);
  if (!nextPath || !nextPath.startsWith('/') || nextPath.startsWith('//') || nextPath.includes('\\')) return fallback;

  const isAdminPath = nextPath === '/admin' || nextPath.startsWith('/admin/');
  const isCustomerPath = nextPath === '/dashboard' || nextPath.startsWith('/dashboard/');
  if (role === 'ADMIN') return isCustomerPath ? fallback : nextPath;
  return isAdminPath ? fallback : nextPath;
}
