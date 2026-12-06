import type { Metadata } from 'next';
import { ClipboardList, MapPin, UserRound } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';

export const metadata: Metadata = {
  title: 'درباره آدرینا لاندری',
  description: 'با روش ثبت سفارش، دریافت لباس و پیگیری خدمات خشکشویی آنلاین آدرینا آشنا شوید.',
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="inner-page container marketing-cards-centered">
        <div className="section-heading">
          <span className="eyebrow">درباره آدرینا</span>
          <h1>خشکشویی را از خانه سفارش بده</h1>
          <p>در آدرینا می‌توانی لباس‌ها و خدمات موردنیازت را آنلاین انتخاب کنی. نشانی و زمان دریافت را ثبت می‌کنی و ادامه سفارش را از حساب کاربری دنبال می‌کنی.</p>
        </div>
        <div className="service-grid service-grid-large">
          <article className="service-card">
            <span className="service-icon"><ClipboardList /></span>
            <h3>انتخاب پیش از سفارش</h3>
            <p>فهرست لباس‌ها و قیمت خدمات مشخص را می‌بینی. هزینه این موارد بعد از بررسی لباس اعلام می‌شود.</p>
          </article>
          <article className="service-card">
            <span className="service-icon"><MapPin /></span>
            <h3>ثبت نشانی و زمان دریافت</h3>
            <p>نشانی موردنظرت را وارد کن و زمان دریافت لباس‌ها را در فرم سفارش انتخاب کن.</p>
          </article>
          <article className="service-card">
            <span className="service-icon"><UserRound /></span>
            <h3>پیگیری از حساب کاربری</h3>
            <p>بعد از ثبت سفارش، می‌توانی جزئیات و وضعیت آن را در حساب کاربری ببینی.</p>
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
