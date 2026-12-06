import Link from 'next/link';
import {redirect} from 'next/navigation';
import {CheckCircle2, Clock3, LogOut, MapPin, PackageCheck} from 'lucide-react';
import {SiteHeader} from '@/components/marketing/site-header';
import {SiteFooter} from '@/components/marketing/site-footer';
import {getSessionUser} from '@/lib/server/auth';
import {prisma} from '@/lib/prisma';
import {getOrderStatusLabel} from '@/lib/order-status-labels';


const toman = (value: number) => `${new Intl.NumberFormat('fa-IR').format(value)} تومان`;
export default async function DashboardPage() {
    const user = await getSessionUser();
    if (!user) redirect('/login?next=/dashboard');
    const [orders, ordersCount, addresses, activeOrders, deliveredOrders] = await Promise.all([
        prisma.order.findMany({
            where: {userId: user.id},
            include: {items: {include: {service: true}}},
            orderBy: {createdAt: 'desc'},
            take: 8
        }),
        prisma.order.count({ where: { userId: user.id } }),
        prisma.address.findMany({where: {userId: user.id}, orderBy: {createdAt: 'desc'}}),
        prisma.order.count({ where: { userId: user.id, status: { notIn: ['DELIVERED', 'CANCELLED'] } } }),
        prisma.order.count({ where: { userId: user.id, status: 'DELIVERED' } }),
    ]);
    return <><SiteHeader/>
        <main className="dashboard-main">
            <div className="container">
                <div className="dashboard-welcome">
                    <div><span className="eyebrow">پنل مشتری</span><h1>سلام {user.firstName} عزیز</h1><p>از اینجا
                        می‌توانی سفارش‌ها و آدرس‌هایت را مدیریت کنی.</p></div>
                    <div className="dashboard-welcome-actions">
                        <Link className="btn btn-outline" href="/dashboard/addresses"><MapPin size={17}/> مدیریت آدرس‌ها</Link>
                        <form action="/api/auth/logout" method="post">
                            <button className="btn btn-outline"><LogOut size={17}/> خروج از حساب</button>
                        </form>
                    </div>
                </div>
                <div className="dashboard-stats customer-dashboard-stats">
                    <article><PackageCheck/><span>کل سفارش‌ها</span><b>{ordersCount.toLocaleString('fa-IR')}</b></article>
                    <article><Clock3/><span>سفارش‌های فعال</span><b>{activeOrders.toLocaleString('fa-IR')}</b></article>
                    <article><CheckCircle2/><span>تحویل‌شده</span><b>{deliveredOrders.toLocaleString('fa-IR')}</b></article>
                    <article><MapPin/><span>آدرس‌های ثبت‌شده</span><b>{addresses.length.toLocaleString('fa-IR')}</b></article>
                </div>
                <section className="orders-panel">
                    <div className="panel-heading">
                        <div><h2>آخرین سفارش‌ها</h2><p>وضعیت سفارش‌هایت را اینجا دنبال کن.</p></div>
                        <Link className="btn btn-primary btn-sm" href="/prices">ثبت سفارش جدید</Link></div>
                    {orders.length === 0 ?
                        <div className="empty-orders"><PackageCheck size={34}/><h3>هنوز سفارشی ثبت نکرده‌ای</h3><p>خدمات
                            موردنیازت را انتخاب کن تا اولین سفارش را ثبت کنیم.</p><Link className="btn btn-primary"
                                                                                        href="/prices">مشاهده
                            قیمت‌ها</Link></div> :
                        <div className="orders-list">{orders.map(order => <Link className="order-row" href={`/dashboard/orders/${order.id}`} key={order.id}>
                            <div>
                                <b>{order.orderNumber}</b><small>{new Date(order.createdAt).toLocaleDateString('fa-IR')}</small>
                            </div>
                            <span
                                className={`status-pill status-${order.status.toLowerCase()}`}>{getOrderStatusLabel(order.status)}</span><b>{toman(order.total)}</b>
                        </Link>)}</div>}
                </section>
            </div>
        </main>
        <SiteFooter/></>;
}
