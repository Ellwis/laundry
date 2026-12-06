import Link from 'next/link';
import { redirect } from 'next/navigation';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { PaymentReviewActions } from '@/components/admin/payment-review-actions';
import { getSessionUser } from '@/lib/server/auth';
import { prisma } from '@/lib/prisma';

const toman = (value: number) => `${new Intl.NumberFormat('fa-IR').format(value)} تومان`;
const statusLabel: Record<string, string> = { PENDING: 'در انتظار پرداخت آنلاین', AWAITING_RECEIPT: 'در انتظار رسید', AWAITING_REVIEW: 'در انتظار بررسی مدیر', APPROVED: 'تأیید شده', REJECTED: 'رد شده', FAILED: 'ناموفق', CANCELLED: 'لغو شده' };
const methodLabel: Record<string, string> = { CARD_TO_CARD: 'کارت‌به‌کارت', ZARINPAL: 'زرین‌پال' };

export default async function AdminPaymentsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/admin/payments');
  if (user.role !== 'ADMIN') redirect('/dashboard');
  const payments = await prisma.payment.findMany({
    include: { order: { select: { id: true, orderNumber: true, user: { select: { firstName: true, lastName: true, phone: true } } } } },
    orderBy: { createdAt: 'desc' },
  });
  return <>
    <SiteHeader />
    <main className="dashboard-main"><div className="container">
      <div className="page-heading"><div><span className="eyebrow">امور مالی</span><h1>پرداخت‌ها</h1><p>رسیدهای کارت‌به‌کارت و تراکنش‌های زرین‌پال.</p></div></div>
      <div className="payment-review-list">
        {payments.length === 0 ? <section className="panel"><p>هنوز پرداختی ثبت نشده است.</p></section> : payments.map(payment => <article className="panel payment-review-card" key={payment.id}>
          <div className="payment-review-card__summary">
            <div><span className="eyebrow">{payment.order.orderNumber} · {methodLabel[payment.method] ?? payment.method}</span><h2>{payment.order.user.firstName} {payment.order.user.lastName}</h2><p dir="ltr">{payment.order.user.phone}</p></div>
            <div className="payment-review-card__amount"><span>{statusLabel[payment.status] ?? payment.status}</span><strong>{toman(payment.amount)}</strong></div>
          </div>
          <div className="payment-review-card__details">
            <div><span>شماره پیگیری واریز</span><strong dir="ltr">{payment.transactionReference ?? payment.providerReference ?? '-'}</strong></div>
            <div><span>نام واریزکننده</span><strong>{payment.payerName ?? '-'}</strong></div>
            <div><span>تاریخ</span><strong>{new Date(payment.createdAt).toLocaleString('fa-IR')}</strong></div>
            <div><span>رسید</span>{payment.receiptUrl ? <a href={payment.receiptUrl} target="_blank" rel="noreferrer">مشاهده رسید</a> : <strong>ندارد</strong>}</div>
          </div>
          {payment.adminNote && <div className="notice notice--info">{payment.adminNote}</div>}
          {payment.method === 'CARD_TO_CARD' && payment.status === 'AWAITING_REVIEW' && <PaymentReviewActions paymentId={payment.id} />}
          <div className="payment-review-card__footer"><Link href={`/admin/orders/${payment.order.id}`} className="text-action">مشاهده سفارش</Link></div>
        </article>)}
      </div>
    </div></main>
    <SiteFooter />
  </>;
}
