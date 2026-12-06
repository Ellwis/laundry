'use client';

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
      <article><span>کل سفارش‌های ۶ ماه اخیر</span><b>{numberFa(totalOrders)}</b></article>
      <article><span>درآمد پرداخت‌شده ۶ ماه اخیر</span><b title={`${numberFa(totalRevenue)} تومان`}>{tomanShort(totalRevenue)} تومان</b></article>
      <article><span>خدمات فعال</span><b>{numberFa(activeServices)}</b></article>
    </div>
    <div className="admin-report-grid">
      <section className="orders-panel admin-chart-card admin-chart-wide"><div className="panel-heading"><div><h2>روند ثبت سفارش</h2><p>تعداد سفارش‌ها به تفکیک ماه</p></div></div>
        <div className="admin-line-chart"><svg viewBox="0 0 400 160" role="img" aria-label="نمودار روند تعداد سفارش‌ها"><line x1="20" y1="136" x2="380" y2="136"/><line x1="20" y1="80" x2="380" y2="80"/><line x1="20" y1="24" x2="380" y2="24"/><polyline points={points} fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>{monthly.map((point, index) => { const x = monthly.length === 1 ? 50 : 24 + index * (352 / (monthly.length - 1)); const y = 136 - (point.orders / maxOrders) * 112; return <circle key={point.label} cx={x} cy={y} r="4" fill="#2563eb"><title>{`${point.label}: ${numberFa(point.orders)} سفارش`}</title></circle>; })}</svg>
          <div className="admin-chart-labels">{monthly.map(point => <span key={point.label}>{point.label}</span>)}</div></div>
      </section>
      <section className="orders-panel admin-chart-card"><div className="panel-heading"><div><h2>درآمد ماهانه</h2><p>فقط سفارش‌های پرداخت‌شده · تومان</p></div></div>
        <div className="admin-column-chart">{monthly.map(point => <div className="admin-column-item" key={point.label}><span>{tomanShort(point.revenue)}</span><div className="admin-column-track"><i style={{ height: `${Math.max(3, point.revenue / maxRevenue * 100)}%` }}/></div><small>{point.label}</small></div>)}</div>
      </section>
      <section className="orders-panel admin-chart-card"><div className="panel-heading"><div><h2>وضعیت سفارش‌ها</h2><p>توزیع سفارش‌های ۶ ماه اخیر</p></div></div>
        <div className="admin-horizontal-chart">{statuses.map(item => <div className="admin-horizontal-item" key={item.label}><div><span>{item.label}</span><b>{numberFa(item.value)}</b></div><div className="admin-horizontal-track"><i style={{ width: `${item.value / maxStatus * 100}%` }}/></div></div>)}</div>
      </section>
      <section className="orders-panel admin-chart-card"><div className="panel-heading"><div><h2>خدمات پرتقاضا</h2><p>بر اساس تعداد اقلام سفارش‌داده‌شده</p></div></div>
        {topServices.length ? <div className="admin-horizontal-chart">{topServices.map(item => <div className="admin-horizontal-item" key={item.label}><div><span>{item.label}</span><b>{numberFa(item.value)}</b></div><div className="admin-horizontal-track"><i style={{ width: `${item.value / maxService * 100}%` }}/></div></div>)}</div> : <p className="admin-chart-empty">هنوز داده‌ای برای نمایش وجود ندارد.</p>}
      </section>
    </div>
  </div>;
}
