'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { useEffect } from 'react';
import { LoginForm } from '@/components/auth/login-form';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Brand } from '@/components/ui/brand';
import { useAuth } from '@/hooks/use-auth';
import { LoadingState } from '@/components/shared/loading-state';
import { getPostLoginPath } from '@/lib/auth/navigation';

export function LoginPageContent({ nextPath }: { readonly nextPath: string }) {
  const router = useRouter();
  const { isLoading, user } = useAuth();

  useEffect(() => {
    if (isLoading || !user) return;
    router.replace(getPostLoginPath(user.role, nextPath));
  }, [isLoading, nextPath, router, user]);

  if (isLoading) {
    return (
      <main className="auth-page">
        <div className="auth-top"><Brand /><ThemeToggle /></div>
        <div className="auth-layout">
          <LoadingState message="در حال بررسی وضعیت ورود..." />
        </div>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-top"><Brand /><ThemeToggle /></div>
      <div className="auth-layout">
        <section className="auth-showcase">
          <div className="auth-showcase__content">
            <span className="auth-showcase__badge"><ShieldCheck size={16} /> ورود و داشبورد نمایشی</span>
            <h2>از ثبت سفارش تا تحویل، همه‌چیز در یک داشبورد مشخص است.</h2>
            <p>جریان ورود، سفارش و پیگیری در همین نسخه با داده‌های mock کار می‌کند و برای نمایش کامل تجربه کاربری آماده است.</p>
            <div className="auth-benefits">
              <span><CheckCircle2 size={18} /> ورود با OTP نمایشی</span>
              <span><CheckCircle2 size={18} /> مشاهده تاریخچه وضعیت سفارش</span>
              <span><CheckCircle2 size={18} /> ثبت و پیگیری رسید کارت به کارت</span>
            </div>
          </div>
          <div className="auth-showcase__mock"><LayoutDashboard size={30} /><div><strong>داشبورد شخصی شما</strong><span>سفارش‌ها، پرداخت‌ها و اطلاعات حساب</span></div></div>
        </section>
        <section className="auth-form-side">
          <LoginForm nextPath={nextPath} />
          <p className="auth-back">با ورود، قوانین استفاده و سیاست حریم خصوصی را می‌پذیرید. <Link href="/">بازگشت به سایت</Link></p>
        </section>
      </div>
    </main>
  );
}
