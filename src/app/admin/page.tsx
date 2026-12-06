import {redirect} from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, BarChart3, CreditCard, Package, UsersRound } from 'lucide-react';
import {SiteHeader} from '@/components/marketing/site-header';
import {SiteFooter} from '@/components/marketing/site-footer';
import {AdminOrderStatus} from '@/components/admin/admin-order-status';
import {getSessionUser} from '@/lib/server/auth';
import {prisma} from '@/lib/prisma';

export const dynamic = 'force-dynamic';
const statuses: Record<string, string> = {
    PENDING: 'ثبت شده',
    CONFIRMED: 'تأیید شده',
    PICKED_UP: 'تحویل گرفته شد',
    PROCESSING: 'در حال شست‌وشو',
    READY_FOR_DELIVERY: 'آماده تحویل',
    DELIVERED: 'تحویل شده',
    CANCELLED: 'لغو شده'
};
const toman = (n: number) => `${new Intl.NumberFormat('fa-IR').format(n)} تومان`;
export default async function AdminPage() {
    const user = await getSessionUser();
    if (!user) redirect('/login?next=/admin');
    if (user.role !== 'ADMIN') redirect('/dashboard');
    const [orders, ordersCount, customers, revenue, pendingPayments] = await Promise.all([prisma.order.findMany({
        include: {
            user: { select: { id: true, firstName: true, lastName: true, phone: true } },
            items: {include: {service: true}}
        }, orderBy: {createdAt: 'desc'}, take: 8
    }), prisma.order.count(), prisma.user.count({where: {role: 'CUSTOMER'}}), prisma.order.aggregate({
        where: {paymentStatus: 'PAID'},
        _sum: {total: true}
    }), prisma.payment.count({ where: { method: 'CARD_TO_CARD', status: 'AWAITING_REVIEW' } })]);
    return <><SiteHeader/>
        <main className="dashboard-main">
            <div className="container">
                <div className="dashboard-welcome">
                    <div><span className="eyebrow">مدیریت لاندری</span><h1>پنل مدیریت</h1><p>مدیریت سفارش‌ها و مشاهده
                        وضعیت عملیات.</p></div>
                </div>
                <div className="admin-quick-links"><Link className="btn btn-outline" href="/admin/services"><Package size={17}/> مدیریت خدمات</Link><Link className="btn btn-outline" href="/admin/reports"><BarChart3 size={17}/> داشبورد گزارشات</Link><Link className="btn btn-outline" href="/admin/users"><UsersRound size={17}/> مدیریت مشتریان</Link><Link className="btn btn-outline" href="/admin/payments"><CreditCard size={17}/> پرداخت‌ها {pendingPayments > 0 ? `(${pendingPayments.toLocaleString('fa-IR')})` : ''}</Link></div>
                <div className="dashboard-stats admin-dashboard-stats">
                    <article><span>کل سفارش‌ها</span><b>{ordersCount.toLocaleString('fa-IR')}</b></article>
                    <article><span>مشتریان</span><b>{customers.toLocaleString('fa-IR')}</b></article>
                    <article><span>درآمد پرداخت‌شده</span><b>{toman(revenue._sum.total ?? 0)}</b></article>
                </div>
                <section className="orders-panel">
                    <div className="panel-heading">
                        <div><h2>سفارش‌های اخیر</h2><p>برای هر سفارش می‌توانی وضعیت بعدی را ثبت کنی.</p></div>
                        <Link className="text-action" href="/admin/orders">مشاهده همه سفارش‌ها <ArrowLeft size={15}/></Link>
                    </div>
                    <div className="orders-list">{orders.map(order => <article className="order-row admin-order-row"
                                                                               key={order.id}>
                        <div>
                            <b>{order.orderNumber}</b><small>{order.user.firstName} {order.user.lastName} · {order.user.phone}</small><small>{order.items.map(i => `${i.service.name} × ${i.quantity}`).join('، ')}</small>
                        </div>
                        <span
                            className="status-pill">{statuses[order.status]}</span><b>{toman(order.total)}</b><AdminOrderStatus
                        id={order.id} status={order.status}/></article>)}</div>
                </section>
            </div>
        </main>
        <SiteFooter/></>;
}
