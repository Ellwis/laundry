'use client';

import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { LoadingState } from '@/components/shared/loading-state';
import { useServiceQuery } from '@/hooks/use-service-query';
import { formatDate } from '@/lib/format';
import { adminService } from '@/services/admin.service';

export function AdminUsersPageContent() {
  const { data, error, isLoading, refetch } = useServiceQuery(() => adminService.getUsers());

  if (isLoading) return <LoadingState message="در حال دریافت کاربران..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data?.length) return <EmptyState title="کاربری برای نمایش وجود ندارد" description="بعد از ورود یا ثبت‌نام کاربران، این جدول تکمیل می‌شود." />;

  return (
    <div className="dashboard-page">
      <div className="page-heading"><div><span>مشتریان</span><h1>کاربران سیستم</h1><p>اطلاعات حساب و تعداد سفارش‌های هر مشتری.</p></div></div>
      <section className="panel">
        <div className="data-table-wrap">
          <table className="data-table">
            <thead><tr><th>کاربر</th><th>شماره موبایل</th><th>ایمیل</th><th>کسب‌وکار</th><th>تعداد سفارش</th><th>عضویت</th></tr></thead>
            <tbody>
              {data.map((user) => (
                <tr key={user.id}>
                  <td><strong>{[user.firstName, user.lastName].filter(Boolean).join(' ') || 'تکمیل نشده'}</strong></td>
                  <td dir="ltr">{user.phone}</td>
                  <td dir="ltr">{user.email ?? '-'}</td>
                  <td>{user.businessName ?? '-'}</td>
                  <td>{user.orderCount.toLocaleString('fa-IR')}</td>
                  <td>{formatDate(user.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
