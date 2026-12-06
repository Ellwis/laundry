'use client';

import Image from 'next/image';
import { Banknote, Check, CreditCard, Loader2, ShieldCheck, WalletCards } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AddonDefinition, TemplateDefinition } from '@/data/catalog';
import { formatToman } from '@/lib/format';
import { orderService } from '@/services/order.service';

type PaymentMethod = 'CARD_TO_CARD' | 'ONLINE' | 'SNAPP_PAY' | 'DIGI_PAY';

interface Props {
  readonly template: TemplateDefinition;
  readonly selectedAddons: readonly AddonDefinition[];
  readonly paymentAvailability: Readonly<Record<PaymentMethod, boolean>>;
}

const methods: readonly { method: PaymentMethod; title: string; description: string; icon: typeof Banknote; recommended?: boolean }[] = [
  { method: 'CARD_TO_CARD', title: 'کارت به کارت', description: 'واریز مستقیم و ثبت شماره پیگیری برای تأیید ادمین', icon: Banknote, recommended: true },
  { method: 'ONLINE', title: 'درگاه بانکی', description: 'پس از اتصال اطلاعات PSP قابل استفاده است', icon: CreditCard },
  { method: 'SNAPP_PAY', title: 'اسنپ‌پی', description: 'نیازمند قرارداد و API فعال سرویس‌دهنده', icon: WalletCards },
  { method: 'DIGI_PAY', title: 'دیجی‌پی', description: 'نیازمند قرارداد و API فعال سرویس‌دهنده', icon: WalletCards },
] as const;

export function CheckoutForm({ template, selectedAddons, paymentAvailability }: Props) {
  const router = useRouter();
  const [method, setMethod] = useState<PaymentMethod>('CARD_TO_CARD');
  const [businessName, setBusinessName] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const addonsTotal = selectedAddons.reduce((sum, item) => sum + item.price, 0);
  const total = template.basePrice + addonsTotal;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(undefined);
    setLoading(true);
    try {
      const data = await orderService.createOrder({
        templateSlug: template.slug,
        addonSlugs: selectedAddons.map((item) => item.slug),
        paymentMethod: method,
        businessName,
        customerNotes: notes,
      });
      router.push(`/dashboard/orders/${data.orderId}?payment=${data.paymentId ?? ''}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطایی رخ داد.');
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={submit} className="checkout-grid">
      <div className="checkout-main">
        <section className="panel checkout-selection">
          <div className="panel-heading"><div><span className="eyebrow">سفارش شما</span><h1>جزئیات را بررسی و روش پرداخت را انتخاب کنید</h1></div></div>
          <div className="checkout-template"><Image src={template.image} alt={template.title} width={150} height={105} /><div><span>{template.category}</span><h2>{template.title}</h2><p>تحویل تقریبی {template.deliveryDays} روز کاری پس از تأیید پرداخت و دریافت اطلاعات پروژه</p></div></div>
          {selectedAddons.length > 0 && <div className="checkout-addons"><strong>امکانات انتخاب‌شده</strong><div>{selectedAddons.map((item) => <span key={item.slug}><Check size={14} /> {item.title}</span>)}</div></div>}
        </section>

        <section className="panel">
          <div className="panel-heading"><div><span className="eyebrow">روش پرداخت</span><h2>چطور می‌خواهید پرداخت کنید؟</h2></div></div>
          <div className="payment-choice-grid">
            {methods.map((item) => {
              const Icon = item.icon;
              const active = method === item.method;
              const enabled = paymentAvailability[item.method];
              return <button type="button" key={item.method} disabled={!enabled} onClick={() => setMethod(item.method)} className={`payment-choice ${active ? 'payment-choice--active' : ''} ${!enabled ? 'payment-choice--disabled' : ''}`}><span className="payment-choice__icon"><Icon size={21} /></span><div><strong>{item.title}{item.recommended && <small>پیشنهادی</small>}{!enabled && <small>به‌زودی</small>}</strong><p>{item.description}</p></div><span className="radio-dot" /></button>;
            })}
          </div>
          {method !== 'CARD_TO_CARD' && <div className="notice notice--info">این روش به سرویس‌دهنده متصل است و ادامه پرداخت از طریق adapter همان provider انجام می‌شود.</div>}
        </section>

        <section className="panel">
          <div className="panel-heading"><div><span className="eyebrow">اطلاعات تکمیلی</span><h2>اطلاعات موردنیاز برای شروع پروژه</h2></div></div>
          <div className="form-grid">
            <label className="form-field"><span>نام کسب‌وکار <small>اختیاری</small></span><input value={businessName} onChange={(event) => setBusinessName(event.target.value)} placeholder="مثلاً شرکت آریا" maxLength={120} /></label>
            <label className="form-field form-field--full"><span>توضیحات اولیه <small>اختیاری</small></span><textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="اگر نکته یا نیاز خاصی دارید اینجا بنویسید..." maxLength={1200} rows={4} /></label>
          </div>
        </section>
      </div>

      <aside className="checkout-summary panel">
        <h2>خلاصه پرداخت</h2>
        <div className="price-line"><span>قیمت قالب</span><strong>{formatToman(template.basePrice)}</strong></div>
        <div className="price-line"><span>امکانات اضافه</span><strong>{formatToman(addonsTotal)}</strong></div>
        <div className="price-total"><span>مبلغ قابل پرداخت</span><strong>{formatToman(total)}</strong></div>
        <div className="checkout-trust"><ShieldCheck size={19} /><span>قبل از ایجاد سفارش، مبلغ و روش پرداخت دوباره ثبت می‌شود و همه تغییرات در تاریخچه سفارش قابل مشاهده است.</span></div>
        {error && <p className="form-error">{error}</p>}
        <button className="btn btn--primary btn--wide btn--large" disabled={loading}>{loading ? <Loader2 size={18} className="spin" /> : null} ثبت سفارش و ادامه پرداخت</button>
        <small className="checkout-note">با ثبت سفارش، هنوز پرداخت کارت به کارت تأیید نشده است؛ بعد از ثبت رسید، ادمین آن را بررسی می‌کند.</small>
      </aside>
    </form>
  );
}
