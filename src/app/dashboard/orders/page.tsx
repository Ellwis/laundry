import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { getSessionUser } from '@/lib/server/auth';
import { prisma } from '@/lib/prisma';

const toman = (value: number) => `${new Intl.NumberFormat('fa-IR').format(value)} تومان`;

export default async function CustomerOrdersPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/dashboard/orders');
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    select: { id: true, orderNumber: true, status: true, total: true, createdAt: true },
  });

  return <>
    <SiteHeader />
    <main className="dashboard-main"><div className="container">
      <div className="page-heading">
        <div><span className="eyebrow">حساب کاربری</span><h1>سفارش‌های من</h1><p>تمام سفارش‌های ثبت‌شده و وضعیت فعلی آن‌ها.</p></div>
        <Link href="/prices" className="btn btn-primary">ثبت سفارش جدید</Link>
      </div>
      <section className="orders-panel">
        {orders.length === 0 ? <div className="empty-orders"><h2>هنوز سفارشی ثبت نکرده‌ای</h2><Link href="/prices" className="btn btn-primary">مشاهده خدمات</Link></div> :
          <div className="orders-list">{orders.map((order) => <Link className="order-row" href={`/dashboard/orders/${order.id}`} key={order.id}>
            <div><b dir="ltr">{order.orderNumber}</b><small>{new Date(order.createdAt).toLocaleDateString('fa-IR')}</small></div>
            <StatusBadge status={order.status} />
            <b>{toman(order.total)}</b>
            <ArrowRight size={17} />
          </Link>)}</div>}
      </section>
    </div></main>
    <SiteFooter />
  </>;
}
