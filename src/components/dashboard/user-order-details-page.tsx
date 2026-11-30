'use client';

import Link from 'next/link';
import { ArrowRight, Banknote, CalendarDays, Circle, CreditCard, FileText } from 'lucide-react';
import { CardReceiptForm } from '@/components/orders/card-receipt-form';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { LoadingState } from '@/components/shared/loading-state';
import { orderStatusMeta, paymentMethodMeta, paymentStatusMeta } from '@/config/orders';
import { useServiceQuery } from '@/hooks/use-service-query';
import { formatDate, formatToman } from '@/lib/format';
import { paymentService } from '@/services/payment.service';
import { userService } from '@/services/user.service';

type OrderStatusKey = keyof typeof orderStatusMeta;
type PaymentMethodKey = keyof typeof paymentMethodMeta;
type PaymentStatusKey = keyof typeof paymentStatusMeta;

export function UserOrderDetailsPage({ orderId }: { readonly orderId: string }) {
  const orderQuery = useServiceQuery(() => userService.getOrder(orderId), [orderId]);
  const cardQuery = useServiceQuery(() => paymentService.getCardToCardInstructions(), []);

  if (orderQuery.isLoading) return <LoadingState message="در حال دریافت جزئیات سفارش..." />;
  if (orderQuery.error) return <ErrorState message={orderQuery.error} onRetry={orderQuery.refetch} />;
  if (!orderQuery.data) return <EmptyState title="سفارش پیدا نشد" description="ممکن است آدرس تغییر کرده باشد یا دسترسی به این سفارش نداشته باشید." />;

  const order = orderQuery.data;
  const payment = order.payments[0];
  const card = payment?.method === 'CARD_TO_CARD' ? cardQuery.data : null;

  return (
    <div className="dashboard-page">
      <div className="page-heading page-heading--order">
        <div>
          <Link href="/dashboard/orders" className="back-link"><ArrowRight size={16} /> بازگشت به سفارش‌ها</Link>
          <span>شماره سفارش <b dir="ltr">{order.orderNumber}</b></span>
          <h1>{order.template.title}</h1>
          <p>ثبت‌شده در {formatDate(order.createdAt)}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="order-details-grid">
        <div className="order-details-main">
          <section className="panel">
            <div className="panel-heading"><div><h2>خلاصه سفارش</h2><p>اطلاعات پایه پروژه و امکانات انتخاب‌شده</p></div></div>
            <div className="detail-grid">
              <div><CalendarDays size={18} /><span>زمان تقریبی اجرا</span><strong>{order.estimatedDeliveryDays} روز کاری</strong></div>
              <div><FileText size={18} /><span>نام کسب‌وکار</span><strong>{order.businessName ?? 'ثبت نشده'}</strong></div>
              <div><Banknote size={18} /><span>مبلغ نهایی</span><strong>{formatToman(order.totalPrice)}</strong></div>
              <div><CreditCard size={18} /><span>روش پرداخت</span><strong>{payment ? paymentMethodMeta[payment.method as PaymentMethodKey] : 'ثبت نشده'}</strong></div>
            </div>
            {order.addons.length > 0 && (
              <div className="order-addons">
                <h3>امکانات اضافه</h3>
                {order.addons.map((addon) => <div key={addon.id}><span>{addon.titleSnapshot}</span><strong>{formatToman(addon.priceSnapshot)}</strong></div>)}
              </div>
            )}
            {order.customerNotes && <div className="order-notes"><strong>توضیحات سفارش</strong><p>{order.customerNotes}</p></div>}
          </section>

          {payment && (
            <section className="panel">
              <div className="panel-heading"><div><h2>وضعیت پرداخت</h2><p>{paymentStatusMeta[payment.status as PaymentStatusKey]}</p></div><span className="payment-state">{paymentMethodMeta[payment.method as PaymentMethodKey]}</span></div>
              {payment.method === 'CARD_TO_CARD' && card && ['AWAITING_RECEIPT', 'REJECTED'].includes(payment.status) ? (
                <>
                  <div className="notice notice--info">مبلغ <strong>{formatToman(payment.amount)}</strong> را به کارت زیر واریز کنید و سپس شماره پیگیری را ثبت کنید.</div>
                  {payment.status === 'REJECTED' && payment.adminNote && <div className="notice notice--danger">علت رد رسید: {payment.adminNote}</div>}
                  <CardReceiptForm
                    paymentId={payment.id}
                    card={card}
                    initialReference={payment.transactionReference}
                    initialPayerName={payment.payerName}
                  />
                </>
              ) : (
                <div className={`notice ${payment.status === 'APPROVED' ? 'notice--success' : 'notice--info'}`}>
                  {payment.status === 'AWAITING_REVIEW'
                    ? 'رسید شما ثبت شده و در صف بررسی ادمین است.'
                    : payment.status === 'APPROVED'
                      ? 'پرداخت تأیید شده است و سفارش وارد مرحله اجرا شده.'
                      : paymentStatusMeta[payment.status as PaymentStatusKey]}
                </div>
              )}
            </section>
          )}
        </div>

        <aside className="panel timeline-panel">
          <div className="panel-heading"><div><h2>تاریخچه سفارش</h2><p>تمام تغییرات وضعیت به ترتیب زمان</p></div></div>
          <div className="timeline">
            {order.statusHistory.map((item, index) => (
              <div className="timeline-item" key={item.id}>
                <span className="timeline-item__dot"><Circle size={10} fill="currentColor" /></span>
                <div>
                  <strong>{orderStatusMeta[item.toStatus as OrderStatusKey]?.label ?? item.toStatus}</strong>
                  <span>{formatDate(item.createdAt)}</span>
                  {item.note && <p>{item.note}</p>}
                </div>
                {index < order.statusHistory.length - 1 && <i />}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
