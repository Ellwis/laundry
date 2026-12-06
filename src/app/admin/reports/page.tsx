import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getSessionUser } from '@/lib/server/auth';
import { prisma } from '@/lib/prisma';
import { AdminReportsCharts } from '@/components/admin/admin-reports-charts';

export const dynamic = 'force-dynamic';
const statusLabels: Record<string, string> = { PENDING: 'ثبت شده', CONFIRMED: 'تأیید شده', PICKED_UP: 'تحویل گرفته شده', PROCESSING: 'در حال شست‌وشو', READY_FOR_DELIVERY: 'آماده تحویل', DELIVERED: 'تحویل شده', CANCELLED: 'لغو شده' };
const monthNames = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
function persianMonthLabel(date: Date) { return `${monthNames[new Intl.DateTimeFormat('en-US-u-ca-persian', { month: 'numeric' }).format(date).length ? Number(new Intl.DateTimeFormat('en-US-u-ca-persian', { month: 'numeric' }).format(date)) - 1 : 0]} ${new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric' }).format(date).slice(-2)}`; }

export default async function AdminReportsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/admin/reports');
  if (user.role !== 'ADMIN') redirect('/dashboard');
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const [orders, approvedPayments, activeServices] = await Promise.all([
    prisma.order.findMany({ where: { createdAt: { gte: start } }, select: { status: true, createdAt: true, items: { select: { quantity: true, service: { select: { name: true } } } } } }),
    prisma.payment.findMany({ where: { status: 'APPROVED', createdAt: { gte: start } }, select: { amount: true, createdAt: true } }),
    prisma.service.count({ where: { isActive: true } }),
  ]);
  const monthly = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const inMonth = orders.filter(order => order.createdAt.getFullYear() === date.getFullYear() && order.createdAt.getMonth() === date.getMonth());
    const paidInMonth = approvedPayments.filter(payment => payment.createdAt.getFullYear() === date.getFullYear() && payment.createdAt.getMonth() === date.getMonth());
    return { label: persianMonthLabel(date), orders: inMonth.length, revenue: paidInMonth.reduce((sum, payment) => sum + payment.amount, 0) };
  });
  const statusCounts = new Map<string, number>();
  const serviceCounts = new Map<string, number>();
  for (const order of orders) {
    statusCounts.set(order.status, (statusCounts.get(order.status) ?? 0) + 1);
    for (const item of order.items) serviceCounts.set(item.service.name, (serviceCounts.get(item.service.name) ?? 0) + item.quantity);
  }
  const statuses = [...statusCounts].map(([key, value]) => ({ label: statusLabels[key] ?? key, value })).sort((a, b) => b.value - a.value);
  const topServices = [...serviceCounts].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 6);
  return <><main className="dashboard-main"><div className="container">
    <div className="dashboard-welcome"><div><span className="eyebrow">گزارش عملکرد</span><h1>داشبورد گزارشات</h1><p>نمای کلی سفارش‌ها و درآمد شش ماه اخیر.</p></div><Link href="/admin" className="btn btn-outline"><ArrowRight size={16}/> بازگشت به پنل</Link></div>
    <AdminReportsCharts monthly={monthly} statuses={statuses} topServices={topServices} totalOrders={orders.length} totalRevenue={monthly.reduce((sum, item) => sum + item.revenue, 0)} activeServices={activeServices}/>
  </div></main></>;
}
