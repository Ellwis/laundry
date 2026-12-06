import type { Metadata } from 'next';
import Link from 'next/link';
import { Shirt, Droplets, Scissors, Wind, Palette, BedDouble, ArrowLeft } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';

export const metadata: Metadata = {
  title: 'خدمات خشکشویی آدرینا | لکه‌بری، اتوکشی و خیاطی',
  description: 'خدمات خشکشویی لباس، لکه‌بری، اتوکشی، خیاطی و شست‌وشوی پتو و منسوجات خانگی در آدرینا لاندری.',
};

const items = [
  ['خشکشویی لباس', 'برای لباس‌هایی مثل پیراهن، شلوار، کت‌وشلوار، بافت و کاپشن. روش رسیدگی با توجه به نوع لباس انتخاب می‌شود.', Shirt],
  ['لکه‌بری', 'برای لکه‌های چربی، جوهر و لکه‌هایی که با شست‌وشوی معمولی پاک نشده‌اند. هزینه پس از بررسی لباس اعلام می‌شود.', Droplets],
  ['خیاطی و تعمیر لباس', 'کوتاهی، تنگ یا گشاد کردن و تعمیر بخش‌های آسیب‌دیده لباس.', Scissors],
  ['اتوکشی', 'برای مرتب‌کردن لباس‌ها پس از شست‌وشو. هزینه با توجه به نوع لباس مشخص می‌شود.', Wind],
  ['رنگرزی', 'برای تغییر یا ترمیم رنگ لباس؛ امکان انجام کار و هزینه آن پس از بررسی مشخص می‌شود.', Palette],
  ['پتو و منسوجات خانه', 'شست‌وشوی پتو، روتختی، ملحفه و روبالشی. لباس یا وسیله موردنظرت را از فهرست قیمت‌ها انتخاب کن.', BedDouble],
] as const;

export default function ServicesPage() {
  return (
    <>
      <SiteHeader />
      <main className="inner-page container marketing-cards-centered">
        <div className="section-heading">
          <span className="eyebrow">خدمات آدرینا</span>
          <h1>خدمات خشکشویی و رسیدگی به لباس‌ها</h1>
          <p>نوع لباس یا خدمتی را که لازم داری پیدا کن. برای بعضی خدمات، هزینه بعد از بررسی لباس اعلام می‌شود.</p>
        </div>
        <div className="service-grid service-grid-large">
          {items.map(([title, text, Icon]) => (
            <article className="service-card" key={title}>
              <span className="service-icon"><Icon size={25} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className="center-action">
          <Link className="btn btn-primary btn-lg" href="/prices">دیدن قیمت‌ها و ثبت سفارش <ArrowLeft size={18} /></Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
