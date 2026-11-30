'use client';

import { Banknote, BarChart3, ReceiptText, ShoppingBag } from 'lucide-react';
import { MetricCard } from '@/components/dashboard/metric-card';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { LoadingState } from '@/components/shared/loading-state';
import { orderStatusMeta, paymentMethodMeta } from '@/config/orders';
import { useServiceQuery } from '@/hooks/use-service-query';
import { formatToman } from '@/lib/format';
import { adminService } from '@/services/admin.service';

type OrderStatusKey = keyof typeof orderStatusMeta;
type PaymentMethodKey = keyof typeof paymentMethodMeta;

export function AdminReportsPageContent() {
  const { data, error, isLoading, refetch } = useServiceQuery(() => adminService.getReports());

  if (isLoading) return <LoadingState message="در حال تولید گزارش‌ها..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return <EmptyState title="گزارشی برای نمایش وجود ندارد" description="بعد از ثبت سفارش و پرداخت، این گزارش‌ها تکمیل می‌شوند." />;

  const maxDailyValue = Math.max(...data.recentDays.map((day) => day.value), 1);

  return (
    <div className="dashboard-page">
      <div className="page-heading"><div><span>تحلیل عملکرد</span><h1>گزارش سفارش و درآمد</h1><p>نمای عملیاتی از حجم سفارش، مبلغ‌ها، وضعیت‌ها و روش‌های پرداخت.</p></div></div>

      <div className="metrics-grid">
        <MetricCard label="کل سفارش‌ها" value={data.totalOrders.toLocaleString('fa-IR')} icon={ShoppingBag} />
        <MetricCard label="درآمد تأییدشده" value={formatToman(data.approvedRevenue)} icon={Banknote} accent="success" />
        <MetricCard label="میانگین ارزش سفارش" value={formatToman(data.averageOrder)} icon={ReceiptText} accent="info" />
        <MetricCard label="تنوع وضعیت سفارش" value={data.byStatus.length.toLocaleString('fa-IR')} icon={BarChart3} accent="warning" />
      </div>

      <div className="reports-grid">
        <section className="panel">
          <div className="panel-heading"><div><h2>ارزش سفارش‌های ۷ روز اخیر</h2><p>مبلغ سفارش‌های ثبت‌شده در هر روز</p></div></div>
          <div className="bar-chart" role="img" aria-label="نمودار سفارش هفت روز اخیر">
            {data.recentDays.map((day) => (
              <div key={day.date} className="bar-chart__item">
                <span className="bar-chart__value">{day.value ? formatToman(day.value) : '۰'}</span>
                <div className="bar-chart__track"><i style={{ height: `${Math.max(5, (day.value / maxDailyValue) * 100)}%` }} /></div>
                <strong>{new Intl.DateTimeFormat('fa-IR', { weekday: 'short' }).format(new Date(day.date))}</strong>
                <small>{day.orders.toLocaleString('fa-IR')} سفارش</small>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading"><div><h2>ترکیب وضعیت سفارش‌ها</h2><p>تعداد سفارش در هر مرحله</p></div></div>
          <div className="report-breakdown">
            {data.byStatus.map((item) => (
              <div key={item.value}>
                <span>{orderStatusMeta[item.value as OrderStatusKey]?.label ?? item.value}</span>
                <strong>{item.count.toLocaleString('fa-IR')}</strong>
                <i><b style={{ width: `${data.totalOrders ? (item.count / data.totalOrders) * 100 : 0}%` }} /></i>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading"><div><h2>روش‌های پرداخت</h2><p>تعداد تراکنش‌ها بر اساس روش انتخابی</p></div></div>
          <div className="report-breakdown">
            {data.byPaymentMethod.map((item) => (
              <div key={item.value}>
                <span>{paymentMethodMeta[item.value as PaymentMethodKey] ?? item.value}</span>
                <strong>{item.count.toLocaleString('fa-IR')}</strong>
                <i><b style={{ width: `${Math.min(100, item.count * 12)}%` }} /></i>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
