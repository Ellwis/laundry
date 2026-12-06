import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { getSessionUser } from '@/lib/server/auth';
import { prisma } from '@/lib/prisma';

const toman = (value: number) => `${new Intl.NumberFormat('fa-IR').format(value)} تومان`;

export default async function AdminOrdersPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/admin/orders');
  if (user.role !== 'ADMIN') redirect('/dashboard');
  const orders = await prisma.order.findMany({
    include: { user: { select: { firstName: true, lastName: true, phone: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return <>
    <SiteHeader />
    <main className="dashboard-main"><div className="container">
      <div className="page-heading">
        <div><span className="eyebrow">مدیریت عملیات</span><h1>همه سفارش‌ها</h1><p>فهرست کامل سفارش‌های مشتریان آدرینا.</p></div>
        <Link href="/admin" className="btn btn-outline"><ArrowRight size={16} /> بازگشت به مدیریت</Link>
      </div>
      <section className="orders-panel">
        {orders.length === 0 ? <div className="empty-orders"><h2>سفارشی ثبت نشده است.</h2></div> :
          <div className="orders-list">{orders.map((order) => <Link className="order-row admin-order-row" href={`/admin/orders/${order.id}`} key={order.id}>
            <div><b dir="ltr">{order.orderNumber}</b><small>{order.user.firstName} {order.user.lastName} · {order.user.phone}</small><small>{new Date(order.createdAt).toLocaleDateString('fa-IR')}</small></div>
            <StatusBadge status={order.status} />
            <b>{toman(order.total)}</b>
            <ArrowRight size={17} />
          </Link>)}</div>}
      </section>
    </div></main>
    <SiteFooter />
  </>;
}
