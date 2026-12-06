import Link from 'next/link';
import { MapPin, Phone, Clock3 } from 'lucide-react';
import { siteConfig } from '@/config/site';

export function SiteFooter() {
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-spline-background" aria-hidden="true">
        <iframe
          src="https://my.spline.design/animatedbackgroundgradientforweb-jvJDeBWjMvShkjPKxPRUswLq"
          title=""
          loading="lazy"
          tabIndex={-1}
        />
      </div>
      <div className="container footer-grid">
        <div>
          <Link href="/" className="brand brand-footer">
            <span className="brand-mark"><span>ل</span></span>
            <span>آدرینا لاندری<small>خشکشویی آنلاین</small></span>
          </Link>
          <p>لباس‌ها و خدمات موردنظرت را آنلاین انتخاب کن. برای دریافت و تحویل، جزئیات سفارش را با تو هماهنگ می‌کنیم.</p>
        </div>
        <div>
          <h3>دسترسی سریع</h3>
          <Link href="/services">خدمات خشکشویی</Link>
          <Link href="/prices">قیمت‌ها و ثبت سفارش</Link>
          <Link href="/about-us">درباره آدرینا</Link>
          <Link href="/blog">مجله آدرینا</Link>
          <Link href="/register">ساخت حساب کاربری</Link>
          <Link href="/login">ورود به حساب</Link>
        </div>
        <div>
          <h3>تماس با آدرینا</h3>
          <span><Phone size={16} /> {siteConfig.supportPhone}</span>
          <span><Clock3 size={16} /> {siteConfig.supportHours}</span>
          <span><MapPin size={16} /> دریافت و تحویل در محدوده‌های تحت پوشش</span>
        </div>
      </div>
      <div className="container footer-bottom">تمامی حقوق این وب‌سایت محفوظ است. © {new Date().getFullYear()} آدرینا لاندری</div>
    </footer>
  );
}
