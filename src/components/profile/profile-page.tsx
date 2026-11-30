'use client';

import { ShieldCheck } from 'lucide-react';
import { ProfileForm } from '@/components/profile/profile-form';
import { EmptyState } from '@/components/shared/empty-state';
import { ErrorState } from '@/components/shared/error-state';
import { LoadingState } from '@/components/shared/loading-state';
import { useServiceQuery } from '@/hooks/use-service-query';
import { userService } from '@/services/user.service';

export function ProfilePageContent() {
  const { data, error, isLoading, refetch } = useServiceQuery(() => userService.getProfile());

  if (isLoading) return <LoadingState message="در حال دریافت اطلاعات پروفایل..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  if (!data) return <EmptyState title="اطلاعات حساب در دسترس نیست" description="بعد از ورود دوباره، این بخش را بررسی کنید." />;

  return (
    <div className="dashboard-page">
      <div className="page-heading"><div><span>حساب کاربری</span><h1>پروفایل و اطلاعات تماس</h1><p>این اطلاعات برای هماهنگی سفارش‌ها و شخصی‌سازی پروژه استفاده می‌شود.</p></div></div>
      <div className="profile-layout">
        <section className="panel">
          <div className="panel-heading"><div><h2>اطلاعات شخصی</h2><p>اطلاعات اصلی حساب را تکمیل یا ویرایش کنید.</p></div></div>
          <ProfileForm profile={data} />
        </section>
        <aside className="panel security-card">
          <span><ShieldCheck size={24} /></span>
          <h2>ورود و سفارش در حالت نمایشی</h2>
          <p>این نسخه کاملاً روی داده‌های mock اجرا می‌شود تا جریان حساب، سفارش و پرداخت بدون وابستگی بیرونی قابل بررسی باشد.</p>
          <small>برای ریست وضعیت، داده‌های ذخیره‌شده این پروژه در مرورگر را پاک کنید.</small>
        </aside>
      </div>
    </div>
  );
}
