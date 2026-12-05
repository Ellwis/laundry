import type { Metadata } from 'next';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { OrderBuilder } from '@/components/orders/order-builder';
export const metadata: Metadata = { title: 'قیمت خدمات خشکشویی', description: 'لیست قیمت خدمات خشکشویی و لباسشویی آدرینا لاندری و ثبت سفارش آنلاین.' };
export default function PricesPage(){return <><SiteHeader/><main className="inner-page container"><OrderBuilder/></main><SiteFooter/></>}
