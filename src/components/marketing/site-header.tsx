'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LogOut, Shirt, UserRound } from 'lucide-react';

interface SessionUser {
  id: string;
  firstName: string | null;
  lastName: string | null;
  phone: string;
  role: 'USER' | 'ADMIN';
}

export function SiteHeader() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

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
    setIsLoggingOut(true);
    try {
      // The API deletes the server-side session and expires the HttpOnly auth cookie.
      const response = await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
      if (!response.ok) throw new Error('Logout failed');
      window.location.assign('/');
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
        <nav className="main-nav">
          <Link href="/">صفحه اصلی</Link>
          <Link href="/services">خدمات</Link>
          <Link href="/prices">قیمت‌ها</Link>
          <Link href="/about-us">درباره ما</Link>
          <Link href="/blog">مجله لاندری</Link>
          <a href="/#contact">تماس با ما</a>
        </nav>
        <div className="header-actions">
          {!isLoading && (user ? (
            <>
              <Link className="btn btn-outline btn-sm" href={user.role === 'ADMIN' ? '/admin' : '/dashboard'}><UserRound size={17} /> حساب کاربری</Link>
              <button className="btn btn-outline btn-sm" type="button" onClick={handleLogout} disabled={isLoggingOut}>
                <LogOut size={17} /> {isLoggingOut ? 'در حال خروج...' : 'خروج'}
              </button>
            </>
          ) : (
            <Link className="btn btn-outline btn-sm" href="/login"><UserRound size={17} /> ورود</Link>
          ))}
          <Link className="btn btn-primary btn-sm" href={user ? '/prices' : '/register'}>
            ثبت سفارش
          </Link>
        </div>
      </div>
    </header>
  );
}
