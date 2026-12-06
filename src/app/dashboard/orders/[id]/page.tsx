import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { getOrderStatusLabel } from '@/lib/order-status-labels';
import { getSessionUser } from '@/lib/server/auth';
import { prisma } from '@/lib/prisma';
import { OrderPaymentPanel } from '@/components/payments/order-payment-panel';
import { isPaymentInProgress } from '@/lib/payments/payment-status';

const toman = (value: number) => `${new Intl.NumberFormat('fa-IR').format(value)} تومان`;
const paymentLabels: Record<string, string> = { PENDING: 'در انتظار پرداخت', AWAITING_RECEIPT: 'در انتظار رسید', AWAITING_REVIEW: 'در انتظار بررسی', APPROVED: 'تأییدشده', REJECTED: 'ردشده', FAILED: 'ناموفق', CANCELLED: 'لغوشده' };
const paymentMethods: Record<string, string> = { CARD_TO_CARD: 'کارت‌به‌کارت', ZARINPAL: 'زرین‌پال' };


export default async function CustomerOrderDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/dashboard');
  const { id } = await params;
  const order = await prisma.order.findFirst({
    where: { id, userId: user.id },
    include: {
      items: { include: { service: { select: { name: true, unit: true } } } },
      address: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
      payments: { orderBy: { createdAt: 'desc' } },
    },
  });
  if (!order) notFound();

  return <>
    <SiteHeader />
    <main className="dashboard-main">
      <div className="container">
        <div className="page-heading page-heading--order">
          <div>
            <Link href="/dashboard" className="back-link"><ArrowRight size={16} /> بازگشت به داشبورد</Link>
            <span>شماره سفارش <b dir="ltr">{order.orderNumber}</b></span>
            <h1>جزئیات سفارش</h1>
            <p>ثبت‌شده در {new Date(order.createdAt).toLocaleString('fa-IR')}</p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <div className="order-details-grid">
          <section className="panel">
            <div className="panel-heading"><div><h2>خدمات سفارش</h2><p>قیمت‌ها بر اساس زمان ثبت سفارش ذخیره شده‌اند.</p></div></div>
            <div className="order-addons">
              {order.items.map((item) => <div key={item.id}>
                <span>{item.service.name} × {item.quantity.toLocaleString('fa-IR')}</span>
                <strong>{item.requiresQuote ? 'در انتظار اعلام قیمت' : toman(item.total)}</strong>
              </div>)}
            </div>
            <div className="detail-grid">
              <div><span>جمع خدمات قیمت‌دار</span><strong>{toman(order.subtotal)}</strong></div>
              <div><span>هزینه دریافت و تحویل</span><strong>{toman(order.deliveryFee)}</strong></div>
              <div><span>تخفیف</span><strong>{toman(order.discount)}</strong></div>
              <div><span>مبلغ فعلی سفارش</span><strong>{toman(order.total)}</strong></div>
            </div>
            {order.items.some((item) => item.requiresQuote) && <div className="notice notice--info">بخشی از خدمات این سفارش نیازمند بررسی است. مبلغ آن پس از بررسی توسط آدرینا اعلام می‌شود و در مبلغ فعلی محاسبه نشده است.</div>}
            {order.customerNote && <div className="order-notes"><strong>توضیحات شما</strong><p>{order.customerNote}</p></div>}
            <OrderPaymentPanel
              orderId={order.id}
              amount={order.total}
              payment={order.payments.find((entry) => isPaymentInProgress(entry.status)) ?? order.payments[0] ?? null}
              hasQuoteItems={order.items.some((item) => item.requiresQuote)}
              cardToCardConfigured={Boolean(process.env.CARD_TO_CARD_BANK_NAME?.trim() && process.env.CARD_TO_CARD_NUMBER?.trim() && process.env.CARD_TO_CARD_HOLDER?.trim())}
              zarinpalConfigured={Boolean(process.env.ZARINPAL_MERCHANT_ID?.trim() && process.env.NEXT_PUBLIC_APP_URL?.trim())}
              card={{
                bankName: process.env.CARD_TO_CARD_BANK_NAME ?? '',
                cardNumber: process.env.CARD_TO_CARD_NUMBER ?? '',
                cardHolder: process.env.CARD_TO_CARD_HOLDER ?? '',
              }}
            />
            {order.payments.length > 0 && <section className="payment-history-panel">
              <div className="panel-heading"><div><h2>سوابق پرداخت</h2><p>تمام تلاش‌های پرداخت این سفارش</p></div></div>
              <div className="payment-history-list">{order.payments.map((entry) => <article key={entry.id}>
                <div><strong>{paymentMethods[entry.method] ?? 'روش پرداخت'}</strong><small>{new Date(entry.createdAt).toLocaleString('fa-IR')}</small></div>
                <span>{paymentLabels[entry.status] ?? 'وضعیت نامشخص'}</span>
                <b>{toman(entry.amount)}</b>
                {entry.adminNote && <p>{entry.adminNote}</p>}
              </article>)}</div>
            </section>}
          </section>

          <aside className="panel">
            <div className="panel-heading"><div><h2>آدرس و زمان دریافت</h2></div></div>
            <div className="detail-grid">
              <div><span>عنوان آدرس</span><strong>{order.address.title}</strong></div>
              <div><span>شهر</span><strong>{order.address.city}</strong></div>
              <div><span>نشانی</span><strong>{order.address.addressLine}</strong></div>
              <div><span>زمان دریافت</span><strong>{new Date(order.pickupAt).toLocaleString('fa-IR')}</strong></div>
              {order.deliveryAt && <div><span>زمان تحویل</span><strong>{new Date(order.deliveryAt).toLocaleString('fa-IR')}</strong></div>}
            </div>
          </aside>

          <section className="panel timeline-panel">
            <div className="panel-heading"><div><h2>تاریخچه سفارش</h2><p>سوابق تغییر وضعیت سفارش</p></div></div>
            <div className="simple-history">
              {order.statusHistory.map((entry) => <div key={entry.id}>
                <span>{new Date(entry.createdAt).toLocaleString('fa-IR')}</span>
                <strong>{getOrderStatusLabel(entry.to)}</strong>
                <p>{entry.note ?? 'بدون توضیحات'}</p>
              </div>)}
            </div>
          </section>
        </div>
      </div>
    </main>
    <SiteFooter />
  </>;
}
