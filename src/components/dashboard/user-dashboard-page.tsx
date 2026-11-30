'use client';

import Link from 'next/link';
import { ArrowLeft, Banknote, ClipboardCheck, Clock3, ShoppingBag } from 'lucide-react';
import { MetricCard } from '@/components/dashboard/metric-card';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { LoadingState } from '@/components/shared/loading-state';
import { useAuth } from '@/hooks/use-auth';
import { useServiceQuery } from '@/hooks/use-service-query';
import { formatDate, formatToman } from '@/lib/format';
import { userService } from '@/services/user.service';

export function UserDashboardPage() {
  const { user } = useAuth();
  const { data, error, isLoading, refetch } = useServiceQuery(() => userService.getDashboardSummary());

  if (isLoading) return <LoadingState message="در حال بارگذاری داشبورد..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return <EmptyState title="داده‌ای برای نمایش وجود ندارد" description="بعد از ثبت سفارش، وضعیت آن در این بخش نمایش داده می‌شود." />;

  const { orders, approvedRevenue } = data;
  const activeOrders = orders.filter((item) => !['DELIVERED', 'CANCELLED'].includes(item.status)).length;
  const latestOrder = orders[0];

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <span>خوش آمدید</span>
          {/*<h1>{user?.firstName ? `${user.firstName}، وضعیت سفارش‌هایت اینجاست` : 'وضعیت سفارش‌هایت اینجاست'}</h1>*/}
          <p>آخرین تغییرات پروژه و پرداخت‌ها را بدون نیاز به پیگیری جداگانه ببین.</p>
        </div>
        <Link href="/#templates" className="btn btn--primary">ثبت سفارش جدید <ArrowLeft size={17} /></Link>
      </div>

      <div className="metrics-grid">
        <MetricCard label="کل سفارش‌ها" value={orders.length.toLocaleString('fa-IR')} description="از ابتدای عضویت" icon={ShoppingBag} />
        <MetricCard label="سفارش فعال" value={activeOrders.toLocaleString('fa-IR')} description="در حال پرداخت یا اجرا" icon={Clock3} accent="warning" />
        <MetricCard label="پرداخت تأییدشده" value={formatToman(approvedRevenue)} icon={Banknote} accent="success" />
        <MetricCard label="آخرین وضعیت" value={latestOrder ? 'به‌روز' : 'بدون سفارش'} description={latestOrder ? formatDate(latestOrder.updatedAt) : 'یک قالب انتخاب کنید'} icon={ClipboardCheck} accent="info" />
      </div>

      {latestOrder && (
        <section className="panel dashboard-featured-order">
          <div className="panel-heading">
            <div><span className="eyebrow">آخرین سفارش</span><h2>{latestOrder.template.title}</h2></div>
            <StatusBadge status={latestOrder.status} />
          </div>
          <div className="featured-order-grid">
            <div><span>شماره سفارش</span><strong dir="ltr">{latestOrder.orderNumber}</strong></div>
            <div><span>مبلغ سفارش</span><strong>{formatToman(latestOrder.totalPrice)}</strong></div>
            <div><span>ثبت سفارش</span><strong>{formatDate(latestOrder.createdAt)}</strong></div>
            <div><span>زمان تقریبی اجرا</span><strong>{latestOrder.estimatedDeliveryDays} روز کاری</strong></div>
          </div>
          <Link className="text-action" href={`/dashboard/orders/${latestOrder.id}`}>مشاهده جزئیات و تاریخچه <ArrowLeft size={16} /></Link>
        </section>
      )}

      <section className="panel">
        <div className="panel-heading">
          <div><h2>آخرین سفارش‌ها</h2><p>مرور سریع سفارش‌های اخیر</p></div>
          <Link href="/dashboard/orders" className="text-action">مشاهده همه <ArrowLeft size={15} /></Link>
        </div>
        {orders.length ? (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>شماره</th><th>قالب</th><th>تاریخ ثبت</th><th>مبلغ</th><th>وضعیت</th><th /></tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td dir="ltr">{order.orderNumber}</td>
                    <td><strong>{order.template.title}</strong></td>
                    <td>{formatDate(order.createdAt)}</td>
                    <td>{formatToman(order.totalPrice)}</td>
                    <td><StatusBadge status={order.status} /></td>
                    <td><Link href={`/dashboard/orders/${order.id}`} className="table-link">جزئیات</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="هنوز سفارشی ثبت نشده" description="از صفحه اصلی قالب مناسب را انتخاب کنید و سفارش جدید بسازید." />
        )}
      </section>
    </div>
  );
}
