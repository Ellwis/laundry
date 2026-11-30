import type { Metadata } from 'next';
import { BookOpen, Shirt, Droplets, Wind } from 'lucide-react';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
export const metadata:Metadata={title:'مجله لاندری',description:'راهنمای نگهداری، شست‌وشو و مراقبت از انواع لباس.'};
const posts=[['راهنمای شست‌وشوی لباس‌های حساس','چطور بر اساس جنس پارچه، روش مناسب شست‌وشو را انتخاب کنیم؟',Shirt],['روش‌های اصولی پاک‌کردن لکه','چرا نوع لکه و جنس پارچه در انتخاب روش لکه‌بری اهمیت دارد؟',Droplets],['چطور لباس‌ها را برای اتوکشی آماده کنیم؟','چند نکته ساده برای حفظ فرم لباس و نتیجه بهتر اتوکشی.',Wind]] as const;
export default function BlogPage(){return <><SiteHeader/><main className="inner-page container"><div className="section-heading"><span className="eyebrow"><BookOpen size={15}/> مجله لاندری</span><h1>نکته‌هایی برای مراقبت بهتر از لباس‌ها</h1><p>راهنماهای کاربردی برای شست‌وشو، لکه‌بری و نگهداری از لباس‌ها.</p></div><div className="service-grid service-grid-large">{posts.map(([title,text,Icon])=><article className="service-card" key={title}><span className="service-icon"><Icon/></span><h3>{title}</h3><p>{text}</p><small className="coming-soon">مقاله به‌زودی منتشر می‌شود</small></article>)}</div></main><SiteFooter/></>}
