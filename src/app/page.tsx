import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Clock3, ShieldCheck, Truck, Sparkles, Shirt, Droplets, Scissors, Wind, CheckCircle2, ShoppingBag, MapPin, House } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';

export const metadata: Metadata = { title: 'خشکشویی آنلاین | دریافت و تحویل از درب منزل', description: 'سفارش آنلاین خشکشویی، لباسشویی، لکه‌بری و اتوکشی با دریافت و تحویل از درب منزل.' };
const services = [
  { icon: Shirt, title: 'خشکشویی تخصصی', text: 'مراقبت از لباس‌های رسمی، مجلسی و پارچه‌های حساس.' },
  { icon: Droplets, title: 'لکه‌بری', text: 'پاک‌کردن لکه‌های سخت با روش‌های متناسب با جنس پارچه.' },
  { icon: Wind, title: 'اتوکشی', text: 'اتوکشی دقیق با تجهیزات بخار صنعتی و حرفه‌ای.' },
  { icon: Scissors, title: 'خیاطی و تعمیر', text: 'کوتاهی، اصلاح سایز و تعمیرات موردنیاز لباس.' },
];
const steps = [
  { icon: ShoppingBag, title: 'انتخاب خدمات و لباس‌ها' },
  { icon: MapPin, title: 'ثبت آدرس و زمان دریافت' },
  { icon: Truck, title: 'تحویل لباس به پیک' },
  { icon: Sparkles, title: 'شست‌وشو و کنترل کیفیت' },
  { icon: House, title: 'تحویل لباس تمیز درب منزل' },
];
export default function HomePage() {
  return <><SiteHeader/><main className="marketing-cards-centered">
    <section className="hero"><div className="container hero-grid"><div className="hero-copy"><span className="eyebrow"><Sparkles size={16}/> خشکشویی آنلاین، ساده‌تر از همیشه</span><h1>لباس‌های تمیز،<br/><em>بدون دردسر رفت‌وآمد</em></h1><p>لباس‌هایت را آنلاین ثبت کن؛ ما از درب منزل تحویل می‌گیریم، با دقت می‌شوییم و در زمان هماهنگ‌شده برمی‌گردانیم.</p><div className="hero-actions"><Link href="/register" className="btn btn-primary btn-lg">ثبت سفارش آنلاین <ArrowLeft size={18}/></Link><Link href="/prices" className="btn btn-outline btn-lg">مشاهده قیمت‌ها</Link></div><div className="hero-points"><span><CheckCircle2 size={16}/> قیمت‌گذاری شفاف</span><span><CheckCircle2 size={16}/> مراقبت تخصصی</span><span><CheckCircle2 size={16}/> دریافت از درب منزل</span></div></div>
    <div className="hero-art"><div className="hero-blob"/><div className="hero-photo"><Image src="/laundry-reference/img05.jpg" alt="خدمات خشکشویی و مراقبت از لباس" fill priority sizes="(max-width: 800px) 90vw, 48vw"/></div><div className="floating-card float-top"><span className="float-icon"><Truck size={20}/></span><div><b>دریافت از درب منزل</b><small>در زمان انتخابی شما</small></div></div><div className="floating-card float-bottom"><span className="float-icon"><ShieldCheck size={20}/></span><div><b>مراقبت از لباس‌ها</b><small>با روش مناسب هر پارچه</small></div></div></div></div></section>
    <section className="benefit-strip"><div className="container benefit-grid"><div><Truck/><b>دریافت و تحویل آسان</b><small>بدون نیاز به مراجعه حضوری</small></div><div><Clock3/><b>صرفه‌جویی در زمان</b><small>انتخاب زمان دلخواه</small></div><div><ShieldCheck/><b>کیفیت قابل اطمینان</b><small>کنترل کیفیت قبل از تحویل</small></div></div></section>
    <section className="section container"><div className="section-heading"><span className="eyebrow">خدمات ما</span><h2>برای هر لباسی، یک راه‌حل حرفه‌ای</h2><p>از لباس‌های روزمره تا پارچه‌های حساس، خدمات متناسب با نیازت را انتخاب کن.</p></div><div className="service-grid">{services.map(({icon:Icon,title,text})=><article className="service-card" key={title}><span className="service-icon"><Icon size={25}/></span><h3>{title}</h3><p>{text}</p></article>)}</div><div className="center-action"><Link href="/services" className="btn btn-outline">مشاهده همه خدمات <ArrowLeft size={17}/></Link></div></section>
    <section className="section section-soft" id="how"><div className="container"><div className="section-heading"><span className="eyebrow">چطور کار می‌کند؟</span><h2>از ثبت سفارش تا تحویل، فقط چند قدم</h2><p>تمام مراحل سفارش در حساب کاربری قابل پیگیری است.</p></div><div className="steps-grid">{steps.map(({ icon: Icon, title })=><article key={title}><span><Icon size={21}/></span><h3>{title}</h3></article>)}</div></div></section>
    <section className="section container cta-section"><div><span className="eyebrow">شروع کن</span><h2>لباس‌هایت آماده یک رسیدگی حرفه‌ای هستند؟</h2><p>همین حالا حساب کاربری بساز و اولین سفارش را ثبت کن.</p></div><Link href="/register" className="btn btn-primary btn-lg">شروع ثبت سفارش <ArrowLeft size={18}/></Link></section>
  </main><SiteFooter/></>;
}
