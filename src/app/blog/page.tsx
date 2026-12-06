import type { Metadata } from 'next';
import { BookOpen, Shirt, Droplets, Wind } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';

export const metadata: Metadata = {
  title: 'مجله آدرینا | راهنمای شست‌وشو و نگهداری لباس',
  description: 'راهنمای شست‌وشو، لکه‌بری و نگهداری از لباس‌ها و پارچه‌های مختلف در مجله آدرینا.',
};

const posts = [
  ['شستن لباس‌های بافت و پشمی', 'قبل از شستن لباس بافت، به برچسب مراقبت آن و روش پیشنهادی شست‌وشو توجه کن.', Shirt],
  ['وقتی لکه از لباس پاک نمی‌شود', 'نوع لکه و جنس پارچه در انتخاب روش لکه‌بری نقش دارند. یک روش برای همه لکه‌ها مناسب نیست.', Droplets],
  ['لباس را چطور برای اتوکشی آماده کنیم؟', 'چند نکته ساده درباره خشک‌بودن لباس، دمای مناسب و توجه به برچسب مراقبت.', Wind],
] as const;

export default function BlogPage() {
  return (
    <>
      <SiteHeader />
      <main className="inner-page container">
        <div className="section-heading">
          <span className="eyebrow"><BookOpen size={15} /> مجله آدرینا</span>
          <h1>چند نکته برای نگهداری بهتر از لباس‌ها</h1>
          <p>در این بخش، درباره شست‌وشو، لکه‌بری و مراقبت از پارچه‌ها می‌نویسیم. مقاله‌ها به‌تدریج منتشر می‌شوند.</p>
        </div>
        <div className="service-grid service-grid-large">
          {posts.map(([title, text, Icon]) => (
            <article className="service-card" key={title}>
              <span className="service-icon"><Icon /></span>
              <h3>{title}</h3>
              <p>{text}</p>
              <small className="coming-soon">این مطلب هنوز منتشر نشده</small>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
