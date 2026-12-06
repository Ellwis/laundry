import { redirect } from 'next/navigation';
import Link from 'next/link';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { ArrowRight } from 'lucide-react';
import { getSessionUser } from '@/lib/server/auth';
import { prisma } from '@/lib/prisma';
import { AdminServicesManager } from '@/components/admin/admin-services-manager';

export const dynamic = 'force-dynamic';

export default async function AdminServicesPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/admin/services');
  if (user.role !== 'ADMIN') redirect('/dashboard');
  const services = await prisma.service.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }], include: { _count: { select: { orderItems: true } } } });
  return <><SiteHeader/><main className="dashboard-main"><div className="container">
    <div className="dashboard-welcome"><div><span className="eyebrow">مدیریت کاتالوگ</span><h1>مدیریت خدمات</h1><p>خدمات قابل سفارش، قیمت و وضعیت نمایش در سایت را مدیریت کنید.</p></div><Link href="/admin" className="btn btn-outline"><ArrowRight size={16}/> بازگشت به پنل</Link></div>
    <AdminServicesManager initialServices={services}/>
  </div></main><SiteFooter/></>;
}
