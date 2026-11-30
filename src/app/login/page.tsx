import type { Metadata } from 'next';
import { AuthForm } from '@/components/auth/auth-form';
export const metadata: Metadata = { title: 'ورود به حساب کاربری', robots: { index: false, follow: false } };
export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  return <AuthForm mode="login" nextPath={params.next?.startsWith('/') ? params.next : '/dashboard'} />;
}
