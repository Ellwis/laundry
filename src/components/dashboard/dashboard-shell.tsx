'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, ClipboardList, CreditCard, LayoutDashboard, MapPin, Menu, ReceiptText, UserRound, UsersRound, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { ThemeToggle } from '@/components/theme/theme-toggle';
import { Brand } from '@/components/ui/brand';

interface Props { readonly mode: 'user' | 'admin'; readonly children: React.ReactNode; }

const userLinks = [
  { href: '/dashboard', label: 'داشبورد', icon: LayoutDashboard, exact: true },
  { href: '/dashboard/orders', label: 'سفارش‌های من', icon: ClipboardList },
  { href: '/dashboard/addresses', label: 'مدیریت آدرس‌ها', icon: MapPin },
  { href: '/dashboard/profile', label: 'پروفایل و اطلاعات', icon: UserRound },
] as const;

const adminLinks = [
  { href: '/admin', label: 'داشبورد مدیریت', icon: LayoutDashboard, exact: true },
  { href: '/admin/orders', label: 'مدیریت سفارش‌ها', icon: ClipboardList },
  { href: '/admin/payments', label: 'بررسی پرداخت‌ها', icon: CreditCard },
  { href: '/admin/reports', label: 'گزارش‌ها', icon: BarChart3 },
  { href: '/admin/users', label: 'کاربران', icon: UsersRound },
] as const;

export function DashboardShell({ mode, children }: Props) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = mode === 'admin' ? adminLinks : userLinks;
  const displayName = user ? ([user.firstName, user.lastName].filter(Boolean).join(' ') || (mode === 'admin' ? 'مدیر سیستم' : 'کاربر')) : (mode === 'admin' ? 'مدیر سیستم' : 'کاربر');

  return (
    <div className={`dashboard-layout dashboard-layout--${mode}`}>
      <aside className={`dashboard-sidebar ${mobileOpen ? 'dashboard-sidebar--open' : ''}`}>
        <div className="dashboard-sidebar__brand"><Brand href={mode === 'admin' ? '/admin' : '/dashboard'} /><button type="button" onClick={() => setMobileOpen(false)} className="icon-button dashboard-sidebar__close"><X size={18} /></button></div>
        <div className="dashboard-sidebar__label">{mode === 'admin' ? 'پنل مدیریت' : 'حساب کاربری'}</div>
        <nav className="dashboard-nav" aria-label={mode === 'admin' ? 'منوی مدیریت' : 'منوی حساب کاربری'}>
          {links.map((link) => {
            const active = 'exact' in link && link.exact ? pathname === link.href : pathname.startsWith(link.href);
            const Icon = link.icon;
            return <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className={active ? 'active' : ''}><Icon size={19} /><span>{link.label}</span></Link>;
          })}
        </nav>
        <div className="dashboard-sidebar__support">
          <ReceiptText size={19} />
          <div><strong>{mode === 'admin' ? 'عملیات روزانه' : 'نیاز به راهنمایی دارید؟'}</strong><span>{mode === 'admin' ? 'پرداخت‌های در انتظار بررسی را فراموش نکنید.' : 'وضعیت سفارش و پرداخت از همین پنل قابل پیگیری است.'}</span></div>
        </div>
      </aside>
      {mobileOpen && <button type="button" className="dashboard-backdrop" aria-label="بستن منو" onClick={() => setMobileOpen(false)} />}
      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <button type="button" className="icon-button dashboard-menu-button" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
          <div className="dashboard-topbar__context"><span>{mode === 'admin' ? 'مدیریت کسب‌وکار' : 'حساب کاربری'}</span><strong>{mode === 'admin' ? 'کنترل سفارش‌ها و گزارش‌ها' : 'پیگیری سفارش‌های شما'}</strong></div>
          <div className="dashboard-topbar__actions"><ThemeToggle /><div className="dashboard-user"><span className="dashboard-user__avatar">{displayName.charAt(0)}</span><div><strong>{displayName}</strong><span dir="ltr">{user?.phone ?? '-'}</span></div></div></div>
        </header>
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
