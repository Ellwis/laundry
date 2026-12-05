import Link from 'next/link';
import { MapPin, Phone, Clock3 } from 'lucide-react';
import { siteConfig } from '@/config/site';
export function SiteFooter() {
  return <footer className="site-footer" id="contact"><div className="container footer-grid">
    <div><Link href="/" className="brand brand-footer"><span className="brand-mark"><span>ل</span></span><span>آدرینا لاندری<small>تمیزی، با خیال راحت</small></span></Link><p>لباس‌هایت را به ما بسپار؛ ما با مراقبت تخصصی، تمیز و مرتب به دستت می‌رسانیم.</p></div>
    <div><h3>دسترسی سریع</h3><Link href="/services">خدمات ما</Link><Link href="/prices">لیست قیمت‌ها</Link><Link href="/about-us">درباره ما</Link><Link href="/blog">مجله لاندری</Link><Link href="/register">ثبت سفارش آنلاین</Link><Link href="/login">حساب کاربری</Link></div>
    <div><h3>ارتباط با ما</h3><span><Phone size={16}/> {siteConfig.supportPhone}</span><span><Clock3 size={16}/> {siteConfig.supportHours}</span><span><MapPin size={16}/> دریافت و تحویل از محدوده‌های تحت پوشش</span></div>
  </div><div className="container footer-bottom">تمامی حقوق این وب‌سایت محفوظ است. © {new Date().getFullYear()} آدرینا لاندری</div></footer>;
}
