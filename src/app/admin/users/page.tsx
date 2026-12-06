import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/server/auth';
import { prisma } from '@/lib/prisma';
import { AdminCustomersTable } from '@/components/admin/admin-customers-table';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const admin = await getSessionUser();
  if (!admin) redirect('/login?next=/admin/users');
  if (admin.role !== 'ADMIN') redirect('/dashboard');

  const users = await prisma.user.findMany({
    where: { role: 'CUSTOMER' },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      phone: true,
      email: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <main className="dashboard-main"><div className="container">
      <div className="page-heading admin-page-heading">
        <div><span className="eyebrow">مدیریت مشتریان</span><h1>کاربران آدرینا</h1><p>فهرست مشتریان و تعداد سفارش‌های ثبت‌شده.</p></div>
        <Link href="/admin" className="btn btn-outline"><ArrowRight size={16} /> بازگشت به مدیریت</Link>
      </div>
      <AdminCustomersTable customers={users} />
    </div></main>
  );
}
