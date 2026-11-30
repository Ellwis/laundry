import Link from 'next/link';
import { Shirt, UserRound } from 'lucide-react';

export function SiteHeader() {
  return <header className="site-header"><div className="container header-inner">
    <Link href="/" className="brand"><span className="brand-mark"><Shirt size={24} /></span><span>لاون<span className="brand-light"> لاندری</span><small>خشکشویی آنلاین</small></span></Link>
    <nav className="main-nav"><Link href="/">صفحه اصلی</Link><Link href="/services">خدمات</Link><Link href="/prices">قیمت‌ها</Link><Link href="/about-us">درباره ما</Link><Link href="/blog">مجله لاندری</Link><a href="/#contact">تماس با ما</a></nav>
    <div className="header-actions"><Link className="btn btn-outline btn-sm" href="/login"><UserRound size={17} /> ورود</Link><Link className="btn btn-primary btn-sm" href="/register">ثبت سفارش</Link></div>
  </div></header>;
}
