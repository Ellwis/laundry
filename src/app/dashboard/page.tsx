import Link from 'next/link';
import {redirect} from 'next/navigation';
import {ArrowLeft, LogOut, MapPin, PackageCheck, Plus, Shirt} from 'lucide-react';
import {SiteHeader} from '@/components/marketing/site-header';
import {SiteFooter} from '@/components/marketing/site-footer';
import {getSessionUser} from '@/lib/server/auth';
import {prisma} from '@/lib/prisma';

const statusLabels: Record<string, string> = {
    PENDING: 'ثبت شده',
    CONFIRMED: 'تأیید شده',
    PICKED_UP: 'تحویل به خشکشویی',
    PROCESSING: 'در حال شست‌وشو',
    READY_FOR_DELIVERY: 'آماده تحویل',
    DELIVERED: 'تحویل شده',
    CANCELLED: 'لغو شده'
};
const toman = (value: number) => `${new Intl.NumberFormat('fa-IR').format(value)} تومان`;
export default async function DashboardPage() {
    const user = await getSessionUser();
    if (!user) redirect('/login?next=/dashboard');
    const [orders, ordersCount, addresses] = await Promise.all([
        prisma.order.findMany({
            where: {userId: user.id},
            include: {items: {include: {service: true}}},
            orderBy: {createdAt: 'desc'},
            take: 8
        }),
        prisma.order.count({ where: { userId: user.id } }),
        prisma.address.findMany({where: {userId: user.id}, orderBy: {createdAt: 'desc'}}),
    ]);
    return <><SiteHeader/>
        <main className="dashboard-main">
            <div className="container">
                <div className="dashboard-welcome">
                    <div><span className="eyebrow">پنل مشتری</span><h1>سلام {user.firstName} عزیز</h1><p>از اینجا
                        می‌توانی سفارش‌ها و آدرس‌هایت را مدیریت کنی.</p></div>
                    <form action="/api/auth/logout" method="post">
                        <button className="btn btn-outline"><LogOut size={17}/> خروج از حساب</button>
                    </form>
                </div>
                <div className="dashboard-stats">
                    <article><PackageCheck/><span>کل سفارش‌ها</span><b>{ordersCount.toLocaleString('fa-IR')}</b>
                    </article>
                    <article><Shirt/><span>آدرس‌های ثبت‌شده</span><b>{addresses.length.toLocaleString('fa-IR')}</b>
                    </article>
                    <article><Plus/><span>شروع سفارش جدید</span><Link href="/prices">انتخاب خدمات <ArrowLeft size={15}/></Link>
                    </article>
                    <article><MapPin/><span>مدیریت آدرس‌ها</span><Link href="/dashboard/addresses">مشاهده آدرس‌ها <ArrowLeft size={15}/></Link>
                    </article>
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
                                className={`status-pill status-${order.status.toLowerCase()}`}>{statusLabels[order.status] ?? order.status}</span><b>{toman(order.total)}</b>
                        </Link>)}</div>}
                </section>
            </div>
        </main>
        <SiteFooter/></>;
}
