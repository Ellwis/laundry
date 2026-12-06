'use client';

import { Activity, CheckCircle2, ClipboardList, Coins, Shirt, TrendingUp } from 'lucide-react';

type MonthlyPoint = { label: string; orders: number; revenue: number };
type NamedValue = { label: string; value: number };
type Props = { monthly: MonthlyPoint[]; statuses: NamedValue[]; topServices: NamedValue[]; totalOrders: number; totalRevenue: number; activeServices: number };
const numberFa = (value: number) => new Intl.NumberFormat('fa-IR').format(value);
const tomanShort = (value: number) => value >= 1_000_000 ? `${numberFa(Number((value / 1_000_000).toFixed(1)))} م` : value >= 1_000 ? `${numberFa(Number((value / 1_000).toFixed(1)))} هز` : numberFa(value);

export function AdminReportsCharts({ monthly, statuses, topServices, totalOrders, totalRevenue, activeServices }: Props) {
  const maxOrders = Math.max(1, ...monthly.map(point => point.orders));
  const maxRevenue = Math.max(1, ...monthly.map(point => point.revenue));
  const maxService = Math.max(1, ...topServices.map(item => item.value));
  const maxStatus = Math.max(1, ...statuses.map(item => item.value));
  const points = monthly.map((point, index) => `${monthly.length === 1 ? 50 : 24 + index * (352 / (monthly.length - 1))},${136 - (point.orders / maxOrders) * 112}`).join(' ');

  return <div className="admin-reports">
    <div className="dashboard-stats admin-dashboard-stats admin-report-stats">
      <article><div className="admin-report-stat-title"><ClipboardList size={18}/><span>کل سفارش‌های ۶ ماه اخیر</span></div><b>{numberFa(totalOrders)}</b></article>
      <article><div className="admin-report-stat-title"><Coins size={18}/><span>درآمد پرداخت‌شده ۶ ماه اخیر</span></div><b title={`${numberFa(totalRevenue)} تومان`}>{tomanShort(totalRevenue)} تومان</b></article>
      <article><div className="admin-report-stat-title"><Shirt size={18}/><span>خدمات فعال</span></div><b>{numberFa(activeServices)}</b></article>
    </div>
    <div className="admin-report-grid">
      <section className="orders-panel admin-chart-card admin-chart-wide admin-chart-orders"><div className="panel-heading"><div className="admin-chart-title"><TrendingUp size={19}/><div><h2>روند ثبت سفارش</h2><p>تعداد سفارش‌ها به تفکیک ماه</p></div></div></div>
        <div className="admin-line-chart"><svg viewBox="0 0 400 160" role="img" aria-label="نمودار روند تعداد سفارش‌ها"><line x1="20" y1="136" x2="380" y2="136"/><line x1="20" y1="80" x2="380" y2="80"/><line x1="20" y1="24" x2="380" y2="24"/><polyline points={points} fill="none" stroke="#0f9f83" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>{monthly.map((point, index) => { const x = monthly.length === 1 ? 50 : 24 + index * (352 / (monthly.length - 1)); const y = 136 - (point.orders / maxOrders) * 112; return <circle key={point.label} cx={x} cy={y} r="4" fill="#0f9f83"><title>{`${point.label}: ${numberFa(point.orders)} سفارش`}</title></circle>; })}</svg>
          <div className="admin-chart-labels">{monthly.map(point => <span key={point.label}>{point.label}</span>)}</div></div>
      </section>
      <section className="orders-panel admin-chart-card admin-chart-revenue"><div className="panel-heading"><div className="admin-chart-title"><Coins size={19}/><div><h2>درآمد ماهانه</h2><p>فقط سفارش‌های پرداخت‌شده · تومان</p></div></div></div>
        <div className="admin-column-chart">{monthly.map(point => <div className="admin-column-item" key={point.label}><span>{tomanShort(point.revenue)}</span><div className="admin-column-track"><i style={{ height: `${Math.max(3, point.revenue / maxRevenue * 100)}%` }}/></div><small>{point.label}</small></div>)}</div>
      </section>
      <section className="orders-panel admin-chart-card admin-chart-status"><div className="panel-heading"><div className="admin-chart-title"><CheckCircle2 size={19}/><div><h2>وضعیت سفارش‌ها</h2><p>توزیع سفارش‌های ۶ ماه اخیر</p></div></div></div>
        <div className="admin-horizontal-chart">{statuses.map(item => <div className="admin-horizontal-item" key={item.label}><div><span>{item.label}</span><b>{numberFa(item.value)}</b></div><div className="admin-horizontal-track"><i style={{ width: `${item.value / maxStatus * 100}%` }}/></div></div>)}</div>
      </section>
      <section className="orders-panel admin-chart-card admin-chart-services"><div className="panel-heading"><div className="admin-chart-title"><Activity size={19}/><div><h2>خدمات پرتقاضا</h2><p>بر اساس تعداد اقلام سفارش‌داده‌شده</p></div></div></div>
        {topServices.length ? <div className="admin-horizontal-chart">{topServices.map(item => <div className="admin-horizontal-item" key={item.label}><div><span>{item.label}</span><b>{numberFa(item.value)}</b></div><div className="admin-horizontal-track"><i style={{ width: `${item.value / maxService * 100}%` }}/></div></div>)}</div> : <p className="admin-chart-empty">هنوز داده‌ای برای نمایش وجود ندارد.</p>}
      </section>
    </div>
  </div>;
}
