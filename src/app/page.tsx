import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Clock3, ShieldCheck, Truck, Sparkles, Shirt, Droplets, Scissors, Wind, CheckCircle2, ShoppingBag, MapPin, House } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';

export const metadata: Metadata = {
  title: 'خشکشویی آنلاین آدرینا | ثبت سفارش و دریافت لباس از منزل',
  description: 'برای خشکشویی لباس، لکه‌بری، اتوکشی و شست‌وشوی منسوجات خانگی آنلاین سفارش ثبت کن. زمان دریافت را انتخاب کن و سفارش را پیگیری کن.',
};

const services = [
  { icon: Shirt, title: 'خشکشویی لباس', text: 'از پیراهن و شلوار تا کت‌وشلوار و لباس‌های بافت؛ خدمت مناسب هر مورد را انتخاب کن.' },
  { icon: Droplets, title: 'لکه‌بری', text: 'اگر لکه‌ای با شست‌وشوی معمولی پاک نشده، برای بررسی و لکه‌بری ثبتش کن.' },
  { icon: Wind, title: 'اتوکشی', text: 'لباس‌ها را برای اتوکشی انتخاب کن؛ هزینه با توجه به نوع لباس اعلام می‌شود.' },
  { icon: Scissors, title: 'خیاطی و تعمیر', text: 'برای کوتاهی، اصلاح اندازه یا تعمیر لباس درخواست ثبت کن.' },
];

const steps = [
  { icon: ShoppingBag, title: 'لباس‌ها و خدمات را انتخاب کن' },
  { icon: MapPin, title: 'نشانی و زمان دریافت را ثبت کن' },
  { icon: Truck, title: 'سفارش را برای دریافت هماهنگ می‌کنیم' },
  { icon: Sparkles, title: 'لباس‌ها در لاندری رسیدگی می‌شوند' },
  { icon: House, title: 'زمان تحویل را با تو هماهنگ می‌کنیم' },
];

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="marketing-cards-centered">
        <section className="hero">
          <div className="container hero-grid">
            <div className="hero-copy">
              <span className="eyebrow"><Sparkles size={16} /> خشکشویی آنلاین آدرینا</span>
              <h1>خشکشویی لباس‌ها،<br /><em>بدون رفت‌وآمد</em></h1>
              <p>لباس‌ها و خدمات موردنیازت را انتخاب کن، نشانی و زمان دریافت را ثبت کن. برای هماهنگی دریافت و تحویل، با تو در ارتباط می‌مانیم.</p>
              <div className="hero-actions">
                <Link href="/prices" className="btn btn-primary btn-lg">ثبت سفارش <ArrowLeft size={18} /></Link>
                <Link href="#services" className="btn btn-outline btn-lg">مشاهده خدمات</Link>
              </div>
              <div className="hero-points">
                <span><CheckCircle2 size={16} /> مشاهده قیمت خدمات</span>
                <span><CheckCircle2 size={16} /> ثبت زمان دریافت</span>
                <span><CheckCircle2 size={16} /> پیگیری سفارش آنلاین</span>
              </div>
            </div>
            <div className="hero-art">
              <div className="hero-blob" />
              <div className="hero-photo">
                <Image src="/laundry-reference/img05.jpg" alt="لباس‌های آماده برای خشکشویی" fill priority sizes="(max-width: 800px) 90vw, 48vw" />
              </div>
              <div className="floating-card float-top">
                <span className="float-icon"><Truck size={20} /></span>
                <div><b>دریافت از نشانی شما</b><small>زمان را هنگام سفارش انتخاب کن</small></div>
              </div>
              <div className="floating-card float-bottom">
                <span className="float-icon"><ShieldCheck size={20} /></span>
                <div><b>قیمت اقلام مشخص</b><small>هزینه خدمات استعلامی جداگانه اعلام می‌شود</small></div>
              </div>
            </div>
          </div>
        </section>

        <section className="benefit-strip">
          <div className="container benefit-grid">
            <div><Truck /><b>دریافت از نشانی شما</b><small>بدون مراجعه به لاندری</small></div>
            <div><Clock3 /><b>انتخاب زمان دریافت</b><small>هنگام ثبت سفارش</small></div>
            <div><ShieldCheck /><b>پیگیری سفارش</b><small>از حساب کاربری خودت</small></div>
          </div>
        </section>

        <section className="section container" id="services">
          <div className="section-heading">
            <span className="eyebrow">خدمات آدرینا</span>
            <h2>برای لباس‌هایت چه کاری انجام می‌دهیم؟</h2>
            <p>لباس روزمره، پوشاک رسمی یا منسوجات خانه؛ خدمت موردنیازت را از فهرست انتخاب کن.</p>
          </div>
          <div className="service-grid">
            {services.map(({ icon: Icon, title, text }) => (
              <article className="service-card" key={title}>
                <span className="service-icon"><Icon size={25} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
          <div className="center-action">
            <Link href="/services" className="btn btn-outline">همه خدمات <ArrowLeft size={17} /></Link>
          </div>
        </section>

        <section className="section section-soft" id="how">
          <div className="container">
            <div className="section-heading">
              <span className="eyebrow">مراحل سفارش</span>
              <h2>از انتخاب لباس تا تحویل</h2>
              <p>سفارش را آنلاین ثبت می‌کنی؛ جزئیات دریافت و تحویل هم با تو هماهنگ می‌شود.</p>
            </div>
            <div className="steps-grid">
              {steps.map(({ icon: Icon, title }) => (
                <article key={title}><span><Icon size={21} /></span><h3>{title}</h3></article>
              ))}
            </div>
          </div>
        </section>

        <section className="section container cta-section">
          <div>
            <span className="eyebrow">ثبت سفارش</span>
            <h2>لباس‌هایت را برای خشکشویی ثبت کن</h2>
            <p>فهرست خدمات و قیمت‌ها را ببین و موارد موردنظرت را انتخاب کن.</p>
          </div>
          <Link href="/prices" className="btn btn-primary btn-lg">مشاهده خدمات و قیمت‌ها <ArrowLeft size={18} /></Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
