import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, Clock3, PackageCheck, UserRound, XCircle } from 'lucide-react';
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

  const activeCount = orders.filter((order) => !['DELIVERED', 'CANCELLED'].includes(order.status)).length;
  const deliveredCount = orders.filter((order) => order.status === 'DELIVERED').length;
  const cancelledCount = orders.filter((order) => order.status === 'CANCELLED').length;

  return (
    <main className="dashboard-main admin-orders-page">
      <div className="container">
        <div className="admin-orders-hero">
          <div className="admin-orders-hero__copy">
            <span className="eyebrow"><PackageCheck size={15} /> مرکز مدیریت سفارش‌ها</span>
            <h1>همه سفارش‌ها</h1>
            <p>سفارش‌های آدرینا را یک‌جا ببین، وضعیتشان را بررسی کن و وارد جزئیات هر سفارش شو.</p>
          </div>
          <Link href="/admin" className="btn btn-outline"><ArrowRight size={16} /> بازگشت به مدیریت</Link>
        </div>

        <section className="admin-orders-stats" aria-label="خلاصه سفارش‌ها">
          <article className="admin-orders-stat admin-orders-stat--total">
            <span className="admin-orders-stat__icon"><PackageCheck size={20} /></span>
            <div><small>کل سفارش‌ها</small><strong>{orders.length.toLocaleString('fa-IR')}</strong></div>
          </article>
          <article className="admin-orders-stat admin-orders-stat--active">
            <span className="admin-orders-stat__icon"><Clock3 size={20} /></span>
            <div><small>در حال انجام</small><strong>{activeCount.toLocaleString('fa-IR')}</strong></div>
          </article>
          <article className="admin-orders-stat admin-orders-stat--delivered">
            <span className="admin-orders-stat__icon"><CheckCircle2 size={20} /></span>
            <div><small>تحویل‌شده</small><strong>{deliveredCount.toLocaleString('fa-IR')}</strong></div>
          </article>
          <article className="admin-orders-stat admin-orders-stat--cancelled">
            <span className="admin-orders-stat__icon"><XCircle size={20} /></span>
            <div><small>لغوشده</small><strong>{cancelledCount.toLocaleString('fa-IR')}</strong></div>
          </article>
        </section>

        <section className="admin-orders-list-panel">
          <div className="admin-orders-list-heading">
            <div><h2>فهرست سفارش‌ها</h2><p>جدیدترین سفارش‌ها در ابتدای فهرست نمایش داده می‌شوند.</p></div>
            <span>{orders.length.toLocaleString('fa-IR')} سفارش</span>
          </div>

          {orders.length === 0 ? (
            <div className="admin-orders-empty"><span><PackageCheck size={28} /></span><h3>هنوز سفارشی ثبت نشده است</h3><p>به‌محض ثبت سفارش توسط مشتری، اطلاعات آن در این بخش نمایش داده می‌شود.</p></div>
          ) : (
            <div className="admin-orders-list">
              {orders.map((order) => {
                const customerName = [order.user.firstName, order.user.lastName].filter(Boolean).join(' ') || 'کاربر آدرینا';
                return (
                  <Link className="admin-orders-card" href={`/admin/orders/${order.id}`} key={order.id}>
                    <div className="admin-orders-card__main">
                      <div className="admin-orders-card__number"><span>شماره سفارش</span><strong dir="ltr">{order.orderNumber}</strong></div>
                      <StatusBadge status={order.status} />
                    </div>
                    <div className="admin-orders-card__meta">
                      <span><UserRound size={15} /><b>{customerName}</b></span>
                      <span dir="ltr" className="admin-orders-card__phone">{order.user.phone}</span>
                      <span><CalendarDays size={15} />{new Date(order.createdAt).toLocaleDateString('fa-IR')}</span>
                    </div>
                    <div className="admin-orders-card__footer">
                      <span>مبلغ سفارش</span><strong>{toman(order.total)}</strong>
                      <span className="admin-orders-card__action">مشاهده جزئیات <ArrowLeft size={16} /></span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
