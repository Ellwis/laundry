import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { AdminOrderStatus } from '@/components/admin/admin-order-status';
import { QuotePriceForm } from '@/components/admin/quote-price-form';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { getSessionUser } from '@/lib/server/auth';
import { prisma } from '@/lib/prisma';

const toman = (value: number) => `${new Intl.NumberFormat('fa-IR').format(value)} تومان`;
const statusLabels: Record<string, string> = {
  PENDING: 'ثبت شده',
  CONFIRMED: 'تأیید شده',
  PICKED_UP: 'تحویل گرفته شده',
  PROCESSING: 'در حال شست‌وشو',
  READY_FOR_DELIVERY: 'آماده تحویل',
  DELIVERED: 'تحویل شده',
  CANCELLED: 'لغو شده',
};

export default async function AdminOrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/admin');
  if (user.role !== 'ADMIN') redirect('/dashboard');
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { firstName: true, lastName: true, phone: true } },
      items: { include: { service: { select: { name: true, unit: true } } } },
      address: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
    },
  });
  if (!order) notFound();

  return <>
    <SiteHeader />
    <main className="dashboard-main">
      <div className="container">
        <div className="page-heading page-heading--order">
          <div>
            <Link href="/admin" className="back-link"><ArrowRight size={16} /> بازگشت به مدیریت</Link>
            <span>شماره سفارش <b dir="ltr">{order.orderNumber}</b></span>
            <h1>جزئیات سفارش</h1>
            <p>{order.user.firstName} {order.user.lastName} · <span dir="ltr">{order.user.phone}</span></p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <div className="admin-order-layout">
          <div className="order-details-main">
            <section className="panel">
              <div className="panel-heading"><div><h2>اقلام سفارش</h2><p>قیمت تاریخی هر قلم در زمان ثبت سفارش</p></div></div>
              <div className="order-addons">
                {order.items.map((item) => <div key={item.id}>
                  <span>{item.service.name} × {item.quantity.toLocaleString('fa-IR')}</span>
                  <strong>{item.requiresQuote ? 'در انتظار اعلام قیمت' : toman(item.total)}</strong>
                  {item.requiresQuote && <QuotePriceForm orderId={order.id} itemId={item.id} />}
                  {item.quotedAt && <small>قیمت توسط مدیر در {new Date(item.quotedAt).toLocaleString('fa-IR')} ثبت شده است.</small>}
                </div>)}
              </div>
              <div className="detail-grid">
                <div><span>جمع خدمات قیمت‌دار</span><strong>{toman(order.subtotal)}</strong></div>
                <div><span>هزینه دریافت و تحویل</span><strong>{toman(order.deliveryFee)}</strong></div>
                <div><span>تخفیف</span><strong>{toman(order.discount)}</strong></div>
                <div><span>مبلغ فعلی</span><strong>{toman(order.total)}</strong></div>
              </div>
              {order.items.some((item) => item.requiresQuote) && <div className="notice notice--info">این سفارش شامل خدمت استعلامی است. قیمت آن هنوز در مبلغ سفارش محاسبه نشده است.</div>}
              {order.customerNote && <div className="order-notes"><strong>یادداشت مشتری</strong><p>{order.customerNote}</p></div>}
            </section>
            <section className="panel">
              <div className="panel-heading"><div><h2>آدرس مشتری</h2></div></div>
              <p>{order.address.province}، {order.address.city}، {order.address.addressLine}</p>
              <p>زمان دریافت: {new Date(order.pickupAt).toLocaleString('fa-IR')}</p>
              {order.deliveryAt && <p>زمان تحویل: {new Date(order.deliveryAt).toLocaleString('fa-IR')}</p>}
            </section>
            <section className="panel">
              <div className="panel-heading"><div><h2>تاریخچه وضعیت</h2></div></div>
              <div className="simple-history">
                {order.statusHistory.map((entry) => <div key={entry.id}>
                  <span>{new Date(entry.createdAt).toLocaleString('fa-IR')}</span>
                  <strong>{statusLabels[entry.to] ?? entry.to}</strong>
                  <p>{entry.note ?? 'بدون توضیحات'}</p>
                </div>)}
              </div>
            </section>
          </div>
          <aside className="panel sticky-action-panel">
            <div className="panel-heading"><div><h2>تغییر وضعیت سفارش</h2><p>تغییر وضعیت در تاریخچه ذخیره می‌شود.</p></div></div>
            <AdminOrderStatus id={order.id} status={order.status} />
          </aside>
        </div>
      </div>
    </main>
    <SiteFooter />
  </>;
}
