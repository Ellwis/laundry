'use client';

import Link from 'next/link';
import { PaymentReviewActions } from '@/components/admin/payment-review-actions';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { LoadingState } from '@/components/shared/loading-state';
import { paymentStatusMeta } from '@/config/orders';
import { useServiceQuery } from '@/hooks/use-service-query';
import { formatDate, formatToman } from '@/lib/format';
import { adminService } from '@/services/admin.service';

type PaymentStatusKey = keyof typeof paymentStatusMeta;

export function AdminPaymentsPageContent() {
  const { data, error, isLoading, refetch } = useServiceQuery(() => adminService.getPaymentsForReview());

  if (isLoading) return <LoadingState message="در حال دریافت پرداخت‌ها..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return <EmptyState title="پرداختی برای نمایش وجود ندارد" description="بعد از ثبت پرداخت‌ها این بخش تکمیل می‌شود." />;

  return (
    <div className="dashboard-page">
      <div className="page-heading"><div><span>امور مالی</span><h1>بررسی پرداخت‌های کارت به کارت</h1><p>رسیدهای ثبت‌شده را کنترل، تأیید یا رد کنید. نتیجه مستقیماً روی وضعیت سفارش اعمال می‌شود.</p></div></div>
      <div className="payment-review-list">
        {data.map((payment) => (
          <article key={payment.id} className={`panel payment-review-card ${payment.status === 'AWAITING_REVIEW' ? 'payment-review-card--attention' : ''}`}>
            <div className="payment-review-card__summary">
              <div><span className="eyebrow">{payment.order.orderNumber}</span><h2>{payment.order.templateTitle}</h2><p>{payment.order.customerName}</p></div>
              <div className="payment-review-card__amount"><span>مبلغ</span><strong>{formatToman(payment.amount)}</strong><small>{paymentStatusMeta[payment.status as PaymentStatusKey]}</small></div>
            </div>
            <div className="payment-review-card__details">
              <div><span>شماره پیگیری</span><strong dir="ltr">{payment.transactionReference ?? '-'}</strong></div>
              <div><span>نام واریزکننده</span><strong>{payment.payerName ?? '-'}</strong></div>
              <div><span>تاریخ ثبت</span><strong>{formatDate(payment.createdAt)}</strong></div>
              <div><span>مشتری</span><strong dir="ltr">{payment.order.customerPhone}</strong></div>
              <div><span>رسید</span>{payment.receiptUrl ? <a href={payment.receiptUrl} target="_blank" rel="noreferrer" className="table-link">مشاهده لینک رسید</a> : <strong>ثبت نشده</strong>}</div>
            </div>
            {payment.adminNote && <div className="notice notice--info">یادداشت بررسی قبلی: {payment.adminNote}</div>}
            {payment.status === 'AWAITING_REVIEW' ? <PaymentReviewActions paymentId={payment.id} onSuccess={refetch} /> : <div className="payment-review-card__footer"><Link href={`/admin/orders/${payment.order.id}`} className="text-action">مشاهده سفارش</Link></div>}
          </article>
        ))}
        {data.length === 0 && <EmptyState title="پرداخت کارت به کارتی برای نمایش وجود ندارد" description="صف بررسی فعلاً خالی است." />}
      </div>
    </div>
  );
}
