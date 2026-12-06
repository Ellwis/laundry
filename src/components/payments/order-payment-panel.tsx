'use client';
import { useState } from 'react';
import { CreditCard, LoaderCircle, Wallet } from 'lucide-react';

type Payment = { id: string; method: string; status: string; amount: number; transactionReference: string | null; payerName: string | null; receiptUrl: string | null; adminNote: string | null; providerReference: string | null };
type CardInfo = { bankName: string; cardNumber: string; cardHolder: string };

const toman = (value: number) => `${new Intl.NumberFormat('fa-IR').format(value)} تومان`;

export function OrderPaymentPanel({ orderId, amount, payment, card, hasQuoteItems }: { orderId: string; amount: number; payment: Payment | null; card: CardInfo; hasQuoteItems: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reference, setReference] = useState(payment?.transactionReference ?? '');
  const [payerName, setPayerName] = useState(payment?.payerName ?? '');
  const [receiptUrl, setReceiptUrl] = useState(payment?.receiptUrl ?? '');
  const [done, setDone] = useState(false);

  async function choose(method: 'CARD_TO_CARD' | 'ZARINPAL') {
    setLoading(true); setError('');
    try {
      const response = await fetch(`/api/orders/${orderId}/payments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ method }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'شروع پرداخت انجام نشد.');
      if (result.data.redirectUrl) { window.location.assign(result.data.redirectUrl); return; }
      window.location.reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'خطای ناشناخته'); }
    finally { setLoading(false); }
  }

  async function submitReceipt(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError('');
    try {
      const response = await fetch(`/api/payments/${payment!.id}/receipt`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ transactionReference: reference, payerName, receiptUrl }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'ثبت رسید انجام نشد.');
      setDone(true);
      window.location.reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'خطای ناشناخته'); }
    finally { setLoading(false); }
  }

  if (payment?.status === 'APPROVED') return <section className="panel"><div className="panel-heading"><div><h2>پرداخت سفارش</h2><p>پرداخت با موفقیت تأیید شده است.</p></div></div><div className="notice notice--success">مبلغ {toman(payment.amount)} پرداخت شده است. {payment.providerReference ? `کد پیگیری: ${payment.providerReference}` : ''}</div></section>;
  if (payment?.method === 'CARD_TO_CARD' && ['AWAITING_RECEIPT', 'REJECTED'].includes(payment.status)) return <section className="panel"><div className="panel-heading"><div><h2>پرداخت کارت‌به‌کارت</h2><p>مبلغ {toman(payment.amount)} را به کارت زیر واریز کنید.</p></div></div><div className="card-payment-box__card"><span>{card.bankName || 'اطلاعات کارت'}</span><strong dir="ltr">{card.cardNumber || 'شماره کارت تنظیم نشده'}</strong><div><span>به نام {card.cardHolder}</span><button type="button" className="mini-button" disabled={!card.cardNumber} onClick={() => navigator.clipboard.writeText(card.cardNumber)}>کپی شماره کارت</button></div></div>{payment.adminNote && <div className="notice notice--danger">علت رد رسید: {payment.adminNote}</div>}<form onSubmit={submitReceipt} className="form-grid"><label className="form-field"><span>شماره پیگیری واریز</span><input dir="ltr" required minLength={4} value={reference} onChange={e => setReference(e.target.value)} /></label><label className="form-field"><span>نام واریزکننده</span><input required minLength={2} value={payerName} onChange={e => setPayerName(e.target.value)} /></label><label className="form-field form-field--full"><span>لینک تصویر رسید (اختیاری)</span><input dir="ltr" type="url" value={receiptUrl} onChange={e => setReceiptUrl(e.target.value)} placeholder="https://..." /></label>{error && <p className="form-error form-field--full">{error}</p>}<div className="form-field--full"><button className="btn btn-primary" disabled={loading || done}>{loading && <LoaderCircle size={16} className="spin" />} ارسال رسید برای بررسی</button></div></form></section>;
  if (payment?.status === 'AWAITING_REVIEW') return <section className="panel"><h2>رسید در انتظار بررسی</h2><p>رسید شما ثبت شده و پس از بررسی مدیر، وضعیت پرداخت مشخص می‌شود.</p></section>;
  if (payment?.method === 'ZARINPAL' && payment.status === 'PENDING') return <section className="panel"><h2>پرداخت آنلاین</h2><p>پرداخت آنلاین هنوز تکمیل نشده است. در صورت لغو یا بروز مشکل، دوباره تلاش کنید.</p><button className="btn btn-primary" disabled={loading} onClick={() => choose('ZARINPAL')}>تلاش مجدد برای پرداخت</button></section>;

  return <section className="panel"><div className="panel-heading"><div><h2>پرداخت سفارش</h2><p>مبلغ قابل پرداخت: {toman(amount)}</p></div></div>{hasQuoteItems ? <div className="notice notice--info">بعد از اعلام قیمت تمام خدمات استعلامی، روش پرداخت فعال می‌شود.</div> : amount <= 0 ? <div className="notice notice--info">مبلغی برای پرداخت ثبت نشده است.</div> : <div className="payment-choice-grid"><button className="btn btn-primary" disabled={loading} onClick={() => choose('ZARINPAL')}><CreditCard size={18} /> پرداخت آنلاین با زرین‌پال</button><button className="btn btn--secondary" disabled={loading} onClick={() => choose('CARD_TO_CARD')}><Wallet size={18} /> کارت‌به‌کارت با تأیید مدیر</button></div>}{error && <p className="form-error">{error}</p>}{loading && <p><LoaderCircle size={16} className="spin" /> در حال آماده‌سازی پرداخت...</p>}</section>;
}
