'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { LoadingState } from '@/components/shared/loading-state';
import { useServiceQuery } from '@/hooks/use-service-query';
import { paymentStatusMeta } from '@/config/orders';
import { formatDate, formatToman } from '@/lib/format';
import { userService } from '@/services/user.service';

export function UserOrdersPage() {
  const { data, error, isLoading, refetch } = useServiceQuery(() => userService.getOrders());

  if (isLoading) return <LoadingState message="در حال دریافت سفارش‌ها..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return <EmptyState title="سفارشی برای نمایش وجود ندارد" description="بعد از ثبت سفارش، این بخش به‌روزرسانی می‌شود." />;

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div><span>سفارش‌ها</span><h1>سفارش‌های من</h1><p>همه سفارش‌ها، مبلغ پرداخت و آخرین وضعیت پروژه را یکجا ببین.</p></div>
        <Link href="/#templates" className="btn btn--primary">سفارش جدید <ArrowLeft size={17} /></Link>
      </div>

      {data.length ? (
        <section className="panel">
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>شماره سفارش</th><th>قالب</th><th>تاریخ</th><th>مبلغ</th><th>پرداخت</th><th>وضعیت</th><th /></tr>
              </thead>
              <tbody>
                {data.map((order) => (
                  <tr key={order.id}>
                    <td dir="ltr">{order.orderNumber}</td>
                    <td><strong>{order.template.title}</strong><small>{order.businessName ?? 'بدون نام کسب‌وکار'}</small></td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{formatToman(order.totalPrice)}</td>
                    <td>{order.payments[0] ? <span className="small-muted">{paymentStatusMeta[order.payments[0].status]}</span> : '-'}</td>
                    <td><StatusBadge status={order.status} /></td>
                    <td><Link href={`/dashboard/orders/${order.id}`} className="table-link">مشاهده</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <EmptyState title="سفارشی برای نمایش وجود ندارد" description="هنوز سفارشی ثبت نکرده‌اید." />
      )}
    </div>
  );
}
