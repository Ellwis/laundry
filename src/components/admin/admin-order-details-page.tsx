'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { OrderStatusForm } from '@/components/admin/order-status-form';
import { PaymentReviewActions } from '@/components/admin/payment-review-actions';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { LoadingState } from '@/components/shared/loading-state';
import { orderStatusMeta, paymentMethodMeta, paymentStatusMeta } from '@/config/orders';
import { useServiceQuery } from '@/hooks/use-service-query';
import { formatDate, formatToman } from '@/lib/format';
import { adminService } from '@/services/admin.service';

type OrderStatusKey = keyof typeof orderStatusMeta;
type PaymentMethodKey = keyof typeof paymentMethodMeta;
type PaymentStatusKey = keyof typeof paymentStatusMeta;

export function AdminOrderDetailsPageContent({ orderId }: { readonly orderId: string }) {
  const { data, error, isLoading, refetch } = useServiceQuery(() => adminService.getOrder(orderId), [orderId]);

  if (isLoading) return <LoadingState message="در حال دریافت جزئیات سفارش..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return <EmptyState title="سفارش پیدا نشد" description="شناسه سفارش نامعتبر است یا داده‌ای برای آن وجود ندارد." />;

  const order = data;

  return (
    <div className="dashboard-page">
      <div className="page-heading page-heading--order">
        <div>
          <Link href="/admin/orders" className="back-link"><ArrowRight size={16} /> بازگشت به سفارش‌ها</Link>
          <span>شماره سفارش <b dir="ltr">{order.orderNumber}</b></span>
          <h1>{order.template.title}</h1>
          <p>{[order.user.firstName, order.user.lastName].filter(Boolean).join(' ') || order.user.phone} · {formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="admin-order-layout">
        <div className="order-details-main">
          <section className="panel">
            <div className="panel-heading"><div><h2>مشخصات سفارش</h2><p>اطلاعات مالی، مشتری و امکانات</p></div></div>
            <div className="detail-grid">
              <div><span>مشتری</span><strong>{[order.user.firstName, order.user.lastName].filter(Boolean).join(' ') || 'کاربر'}</strong></div>
              <div><span>شماره موبایل</span><strong dir="ltr">{order.user.phone}</strong></div>
              <div><span>کسب‌وکار</span><strong>{order.businessName ?? order.user.businessName ?? '-'}</strong></div>
              <div><span>مبلغ سفارش</span><strong>{formatToman(order.totalPrice)}</strong></div>
            </div>
            {order.addons.length > 0 && <div className="order-addons"><h3>آپشن‌ها</h3>{order.addons.map((item) => <div key={item.id}><span>{item.titleSnapshot}</span><strong>{formatToman(item.priceSnapshot)}</strong></div>)}</div>}
            {order.customerNotes && <div className="order-notes"><strong>توضیحات مشتری</strong><p>{order.customerNotes}</p></div>}
          </section>

          <section className="panel">
            <div className="panel-heading"><div><h2>پرداخت‌ها</h2><p>سوابق و وضعیت پرداخت این سفارش</p></div></div>
            {order.payments.map((payment) => (
              <div key={payment.id} className="admin-payment-card">
                <div>
                  <span>{paymentMethodMeta[payment.method as PaymentMethodKey]}</span>
                  <strong>{formatToman(payment.amount)}</strong>
                  <small>{paymentStatusMeta[payment.status as PaymentStatusKey]} · {formatDate(payment.createdAt)}</small>
                  {payment.transactionReference && <small>پیگیری: <b dir="ltr">{payment.transactionReference}</b></small>}
                  {payment.payerName && <small>واریزکننده: {payment.payerName}</small>}
                  {payment.adminNote && <p>یادداشت ادمین: {payment.adminNote}</p>}
                </div>
                {payment.status === 'AWAITING_REVIEW' && <PaymentReviewActions paymentId={payment.id} onSuccess={refetch} />}
              </div>
            ))}
          </section>

          <section className="panel">
            <div className="panel-heading"><div><h2>تاریخچه وضعیت</h2><p>ردیابی همه تغییرات سفارش</p></div></div>
            <div className="simple-history">
              {order.statusHistory.map((item) => (
                <div key={item.id}>
                  <span>{formatDate(item.createdAt)}</span>
                  <strong>{orderStatusMeta[item.toStatus as OrderStatusKey]?.label ?? item.toStatus}</strong>
                  <p>{item.note ?? 'بدون یادداشت'}{item.changedBy ? ` · ${[item.changedBy.firstName, item.changedBy.lastName].filter(Boolean).join(' ') || item.changedBy.phone}` : ''}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="panel sticky-action-panel">
          <div className="panel-heading"><div><h2>تغییر وضعیت سفارش</h2><p>هر تغییر در تاریخچه ثبت می‌شود.</p></div></div>
          <OrderStatusForm orderId={order.id} currentStatus={order.status} onSuccess={refetch} />
        </aside>
      </div>
    </div>
  );
}
