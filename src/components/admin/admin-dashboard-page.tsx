'use client';

import Link from 'next/link';
import { ArrowLeft, Banknote, ClipboardList, CreditCard, UsersRound } from 'lucide-react';
import { MetricCard } from '@/components/dashboard/metric-card';
import { StatusBadge } from '@/components/dashboard/status-badge';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { LoadingState } from '@/components/shared/loading-state';
import { useServiceQuery } from '@/hooks/use-service-query';
import { formatDate, formatToman } from '@/lib/format';
import { adminService } from '@/services/admin.service';

export function AdminDashboardPageContent() {
  const { data, error, isLoading, refetch } = useServiceQuery(() => adminService.getDashboardSummary());

  if (isLoading) return <LoadingState message="در حال بارگذاری داشبورد مدیریت..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return <EmptyState title="گزارش مدیریتی در دسترس نیست" description="دوباره تلاش کنید." />;

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div><span>نمای کلی مدیریت</span><h1>وضعیت امروز کسب‌وکار</h1><p>سفارش‌ها، درآمد تأییدشده و پرداخت‌های نیازمند بررسی را از اینجا کنترل کنید.</p></div>
        <Link href="/admin/orders" className="btn btn--primary">مدیریت سفارش‌ها <ArrowLeft size={17} /></Link>
      </div>

      <div className="metrics-grid">
        <MetricCard label="کل سفارش‌ها" value={data.ordersCount.toLocaleString('fa-IR')} icon={ClipboardList} />
        <MetricCard label="کاربران" value={data.usersCount.toLocaleString('fa-IR')} icon={UsersRound} accent="info" />
        <MetricCard label="درآمد تأییدشده" value={formatToman(data.revenue)} icon={Banknote} accent="success" />
        <MetricCard label="پرداخت نیازمند بررسی" value={data.pendingPayments.toLocaleString('fa-IR')} icon={CreditCard} accent="warning" />
      </div>

      {data.pendingPayments > 0 && (
        <div className="admin-alert">
          <CreditCard size={20} />
          <div><strong>{data.pendingPayments.toLocaleString('fa-IR')} پرداخت کارت به کارت در صف بررسی است.</strong><span>برای جلوگیری از تأخیر در شروع سفارش‌ها، رسیدها را بررسی کنید.</span></div>
          <Link href="/admin/payments" className="btn btn--secondary">بررسی پرداخت‌ها</Link>
        </div>
      )}

      <section className="panel">
        <div className="panel-heading"><div><h2>آخرین سفارش‌ها</h2><p>سفارش‌های ثبت‌شده به ترتیب زمان</p></div><Link href="/admin/orders" className="text-action">مشاهده همه <ArrowLeft size={15} /></Link></div>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead><tr><th>شماره</th><th>مشتری</th><th>قالب</th><th>تاریخ</th><th>مبلغ</th><th>وضعیت</th><th /></tr></thead>
            <tbody>
              {data.recentOrders.map((order) => (
                <tr key={order.id}>
                  <td dir="ltr">{order.orderNumber}</td>
                  <td><strong>{[order.user.firstName, order.user.lastName].filter(Boolean).join(' ') || order.user.phone}</strong><small dir="ltr">{order.user.phone}</small></td>
                  <td>{order.template.title}</td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>{formatToman(order.totalPrice)}</td>
                  <td><StatusBadge status={order.status} /></td>
                  <td><Link className="table-link" href={`/admin/orders/${order.id}`}>مدیریت</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
