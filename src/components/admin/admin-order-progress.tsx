const steps = [
  { status: 'PENDING', label: 'ثبت سفارش' },
  { status: 'CONFIRMED', label: 'تأیید سفارش' },
  { status: 'PICKED_UP', label: 'دریافت لباس' },
  { status: 'PROCESSING', label: 'شست‌وشو' },
  { status: 'READY_FOR_DELIVERY', label: 'آماده تحویل' },
  { status: 'DELIVERED', label: 'تحویل به مشتری' },
] as const;
const persianNumbers = ['۱', '۲', '۳', '۴', '۵', '۶'];

export function AdminOrderProgress({ status }: { status: string }) {
  const currentIndex = steps.findIndex((step) => step.status === status);
  return (
    <section className="panel admin-order-progress-panel">
      <div className="panel-heading"><div><h2>مراحل انجام سفارش</h2><p>مسیر سفارش از ثبت تا تحویل</p></div></div>
      {status === 'CANCELLED' ? <div className="admin-order-cancelled">این سفارش لغو شده است.</div> :
        <ol className="admin-order-progress" dir="rtl">{steps.map((step, index) => {
          const completed = currentIndex > index;
          const active = currentIndex === index;
          return <li key={step.status} className={completed ? 'is-completed' : active ? 'is-current' : ''}>
            <span className="admin-order-progress__number">{persianNumbers[index]}</span>
            <span className="admin-order-progress__label">{step.label}</span>
          </li>;
        })}</ol>}
    </section>
  );
}
