'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, CreditCard, LayoutDashboard, Package, Shirt, ShoppingBag, UsersRound } from 'lucide-react';

const items = [
  { href: '/admin', label: 'داشبورد', icon: LayoutDashboard, exact: true },
  { href: '/admin/orders', label: 'همه سفارش‌ها', icon: ShoppingBag },
  { href: '/admin/services', label: 'مدیریت خدمات', icon: Package },
  { href: '/admin/reports', label: 'داشبورد گزارشات', icon: BarChart3 },
  { href: '/admin/users', label: 'مدیریت مشتریان', icon: UsersRound },
  { href: '/admin/payments', label: 'پرداخت‌ها', icon: CreditCard },
];

export function AdminNavigation() {
  const pathname = usePathname();
  return (
    <header className="admin-topbar">
      <div className="admin-topbar__inner">
        <Link href="/" className="admin-brand" aria-label="آدرینا؛ بازگشت به صفحه اصلی"><span className="brand-mark"><Shirt size={23} /></span><span>آدرینا <small>خشکشویی آنلاین</small></span></Link>
        <nav className="admin-navigation" aria-label="منوی مدیریت">
      <div className="admin-navigation__inner">
        {items.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return <Link key={href} href={href} className={active ? 'is-active' : undefined} aria-current={active ? 'page' : undefined}><Icon size={17} /><span>{label}</span></Link>;
        })}
      </div>
        </nav>
      </div>
    </header>
  );
}
