import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { getSessionUser } from '@/lib/server/auth';
import { prisma } from '@/lib/prisma';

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

  return <>
    <SiteHeader />
    <main className="dashboard-main"><div className="container">
      <div className="page-heading">
        <div><span className="eyebrow">مدیریت مشتریان</span><h1>کاربران آدرینا</h1><p>فهرست مشتریان و تعداد سفارش‌های ثبت‌شده.</p></div>
        <Link href="/admin" className="btn btn-outline"><ArrowRight size={16} /> بازگشت به مدیریت</Link>
      </div>
      <section className="orders-panel">
        <div className="panel-heading"><div><h2>{users.length.toLocaleString('fa-IR')} مشتری</h2></div></div>
        {users.length === 0 ? <div className="empty-orders"><h2>هنوز مشتری ثبت‌نام نکرده است.</h2></div> :
          <div className="data-table-wrap">
            <table className="data-table">
              <thead><tr><th>نام</th><th>شماره موبایل</th><th>ایمیل</th><th>تعداد سفارش</th><th>تاریخ عضویت</th></tr></thead>
              <tbody>{users.map((customer) => <tr key={customer.id}>
                <td><strong>{[customer.firstName, customer.lastName].filter(Boolean).join(' ') || 'تکمیل نشده'}</strong></td>
                <td dir="ltr">{customer.phone}</td>
                <td dir="ltr">{customer.email ?? '-'}</td>
                <td>{customer._count.orders.toLocaleString('fa-IR')}</td>
                <td>{new Date(customer.createdAt).toLocaleDateString('fa-IR')}</td>
              </tr>)}</tbody>
            </table>
          </div>}
      </section>
    </div></main>
    <SiteFooter />
  </>;
}
