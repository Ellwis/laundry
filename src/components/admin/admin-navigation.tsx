'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, CreditCard, LayoutDashboard, Package, UsersRound } from 'lucide-react';

const items = [
  { href: '/admin', label: 'داشبورد', icon: LayoutDashboard, exact: true },
  { href: '/admin/services', label: 'مدیریت خدمات', icon: Package },
  { href: '/admin/reports', label: 'داشبورد گزارشات', icon: BarChart3 },
  { href: '/admin/users', label: 'مدیریت مشتریان', icon: UsersRound },
  { href: '/admin/payments', label: 'پرداخت‌ها', icon: CreditCard },
];

export function AdminNavigation() {
  const pathname = usePathname();
  return (
    <nav className="admin-navigation" aria-label="منوی مدیریت">
      <div className="admin-navigation__inner">
        {items.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return <Link key={href} href={href} className={active ? 'is-active' : undefined} aria-current={active ? 'page' : undefined}><Icon size={17} /><span>{label}</span></Link>;
        })}
      </div>
    </nav>
  );
}
