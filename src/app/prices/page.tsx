import type { Metadata } from 'next';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { OrderBuilder } from '@/components/orders/order-builder';
export const metadata: Metadata = { title: 'قیمت خشکشویی آدرینا | فهرست خدمات و ثبت سفارش', description: 'قیمت لباس‌ها و خدمات خشکشویی آدرینا را ببین، موارد موردنظرت را انتخاب کن و سفارش را آنلاین ثبت کن.' };
export default function PricesPage(){return <><SiteHeader/><main className="inner-page container"><OrderBuilder/></main><SiteFooter/></>}
