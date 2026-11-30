'use client';

import Link from 'next/link';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { LoadingState } from '@/components/shared/loading-state';
import { paymentMethodMeta } from '@/config/orders';
import { useServiceQuery } from '@/hooks/use-service-query';
import { formatDate, formatToman } from '@/lib/format';
import { adminService } from '@/services/admin.service';

type PaymentMethodKey = keyof typeof paymentMethodMeta;

export function AdminOrdersPageContent() {
  const { data, error, isLoading, refetch } = useServiceQuery(() => adminService.listOrders());

  if (isLoading) return <LoadingState message="در حال دریافت سفارش‌ها..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data?.length) return <EmptyState title="سفارشی برای مدیریت وجود ندارد" description="بعد از ثبت سفارش توسط کاربران، این بخش تکمیل می‌شود." />;

  return (
    <div className="dashboard-page">
      <div className="page-heading"><div><span>عملیات</span><h1>مدیریت سفارش‌ها</h1><p>وضعیت سفارش، مشتری، مبلغ و روش پرداخت همه پروژه‌ها را بررسی کنید.</p></div></div>
      <section className="panel">
        <div className="data-table-wrap">
          <table className="data-table">
            <thead><tr><th>شماره سفارش</th><th>مشتری</th><th>قالب</th><th>مبلغ</th><th>پرداخت</th><th>وضعیت</th><th>آخرین تغییر</th><th /></tr></thead>
            <tbody>
              {data.map((order) => (
                <tr key={order.id}>
                  <td dir="ltr">{order.orderNumber}</td>
                  <td><strong>{[order.user.firstName, order.user.lastName].filter(Boolean).join(' ') || 'کاربر'}</strong><small dir="ltr">{order.user.phone}</small></td>
                  <td>{order.template.title}</td>
                  <td>{formatToman(order.totalPrice)}</td>
                  <td>{order.payments[0] ? paymentMethodMeta[order.payments[0].method as PaymentMethodKey] : '-'}</td>
                  <td><StatusBadge status={order.status} /></td>
                  <td>{formatDate(order.updatedAt)}</td>
                  <td><Link href={`/admin/orders/${order.id}`} className="table-link">جزئیات</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
