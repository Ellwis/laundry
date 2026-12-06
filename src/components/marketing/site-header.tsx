'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, Menu, Shirt, UserRound, X } from 'lucide-react';
import { getAccountHomePath } from '@/lib/auth/navigation';

interface SessionUser {
  id: string;
  firstName: string | null;
  lastName: string | null;
  phone: string;
  role: 'CUSTOMER' | 'USER' | 'ADMIN';
}

export function SiteHeader() {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMobileMenuOpen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    let active = true;

    fetch('/api/auth/me', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Unable to read session');
        return response.json();
      })
      .then((result: { data: SessionUser | null }) => {
        if (active) setUser(result.data);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsMobileMenuOpen(false);
    setIsLoggingOut(true);
    try {
      // The API deletes the server-side session and expires the HttpOnly auth cookie.
      const response = await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
      if (!response.ok) throw new Error('Logout failed');
      setUser(null);
      setIsLoggingOut(false);
      router.push('/');
      router.refresh();
    } catch {
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand">
          <span className="brand-mark"><Shirt size={24} /></span>
          <span>آدرینا<span className="brand-light"> لاندری</span><small>خشکشویی آنلاین</small></span>
        </Link>
        <nav className="main-nav main-nav--right" aria-label="منوی اصلی">
          <Link href="/">صفحه اصلی</Link>
          <Link href="/services">خدمات</Link>
          <Link href="/prices">قیمت‌ها</Link>
          <Link href="/about-us">درباره ما</Link>
          <Link href="/blog">مجله آدرینا</Link>
          <Link href="/#contact">تماس با ما</Link>
        </nav>
        <div className="header-actions">
          {!isLoading && (user ? (
            <>
              <Link className="btn btn-outline btn-sm" href={getAccountHomePath(user.role)}><UserRound size={17} /> حساب کاربری</Link>
              <button className="btn btn-outline btn-sm" type="button" onClick={handleLogout} disabled={isLoggingOut}>
                <LogOut size={17} /> {isLoggingOut ? 'در حال خروج...' : 'خروج'}
              </button>
            </>
          ) : (
            <Link className="btn btn-outline btn-sm" href="/login"><UserRound size={17} /> ورود</Link>
          ))}
          <Link className="btn btn-primary btn-sm" href="/prices">
            ثبت سفارش
          </Link>
        </div>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={isMobileMenuOpen ? 'بستن منو' : 'باز کردن منو'}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsMobileMenuOpen((open) => !open)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
      {isMobileMenuOpen && (
        <>
          <button
            className="mobile-menu-backdrop"
            type="button"
            aria-label="بستن منو"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <aside className="mobile-menu-drawer" id="mobile-navigation" aria-label="ناوبری موبایل">
            <nav className="mobile-menu-links">
              <Link href="/" onClick={() => setIsMobileMenuOpen(false)}>صفحه اصلی</Link>
              <Link href="/services" onClick={() => setIsMobileMenuOpen(false)}>خدمات</Link>
              <Link href="/prices" onClick={() => setIsMobileMenuOpen(false)}>قیمت‌ها</Link>
              <Link href="/about-us" onClick={() => setIsMobileMenuOpen(false)}>درباره ما</Link>
              <Link href="/blog" onClick={() => setIsMobileMenuOpen(false)}>مجله آدرینا</Link>
              <Link href="/#contact" onClick={() => setIsMobileMenuOpen(false)}>تماس با ما</Link>
            </nav>
            <div className="mobile-menu-actions">
              {!isLoading && <Link className="btn btn-outline" href={user ? getAccountHomePath(user.role) : '/login'} onClick={() => setIsMobileMenuOpen(false)}><UserRound size={17} /> {user ? 'حساب کاربری' : 'ورود'}</Link>}
              <Link className="btn btn-primary" href="/prices" onClick={() => setIsMobileMenuOpen(false)}>ثبت سفارش</Link>
              {user && <button className="btn btn-outline" type="button" onClick={handleLogout} disabled={isLoggingOut}><LogOut size={17} /> {isLoggingOut ? 'در حال خروج...' : 'خروج'}</button>}
            </div>
          </aside>
        </>
      )}
    </header>
  );
}
