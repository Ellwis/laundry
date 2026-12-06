'use client';

import { useState } from 'react';
import { CreditCard, LoaderCircle, Wallet, Copy, ShieldCheck } from 'lucide-react';

type Payment = { id: string; method: string; status: string; amount: number; transactionReference: string | null; payerName: string | null; receiptUrl: string | null; adminNote: string | null; providerReference: string | null };
type CardInfo = { bankName: string; cardNumber: string; cardHolder: string };

const toman = (value: number) => `${new Intl.NumberFormat('fa-IR').format(value)} تومان`;
const paymentStatusLabel: Record<string, string> = {
  PENDING: 'در انتظار تکمیل پرداخت آنلاین',
  AWAITING_RECEIPT: 'در انتظار ثبت رسید',
  AWAITING_REVIEW: 'رسید در انتظار بررسی مدیر',
  APPROVED: 'پرداخت تأیید شده',
  REJECTED: 'رسید نیازمند اصلاح',
  FAILED: 'پرداخت ناموفق',
  CANCELLED: 'پرداخت لغو شده',
};

export function OrderPaymentPanel({
  orderId,
  amount,
  payment,
  card,
  hasQuoteItems,
  cardToCardConfigured,
  zarinpalConfigured,
}: {
  orderId: string;
  amount: number;
  payment: Payment | null;
  card: CardInfo;
  hasQuoteItems: boolean;
  cardToCardConfigured: boolean;
  zarinpalConfigured: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reference, setReference] = useState(payment?.transactionReference ?? '');
  const [payerName, setPayerName] = useState(payment?.payerName ?? '');
  const [receiptUrl, setReceiptUrl] = useState('');

  async function choose(method: 'CARD_TO_CARD' | 'ZARINPAL') {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/orders/${orderId}/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'شروع پرداخت انجام نشد.');
      if (result.data.redirectUrl) {
        window.location.assign(result.data.redirectUrl);
        return;
      }
      window.location.reload();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'خطای ناشناخته');
    } finally {
      setLoading(false);
    }
  }

  async function submitReceipt(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!payment) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/payments/${payment.id}/receipt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactionReference: reference, payerName, receiptUrl }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'ثبت رسید انجام نشد.');
      window.location.reload();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'خطای ناشناخته');
    } finally {
      setLoading(false);
    }
  }

  const paymentIsApproved = payment?.status === 'APPROVED';
  const canSendReceipt = payment?.method === 'CARD_TO_CARD' && ['AWAITING_RECEIPT', 'REJECTED'].includes(payment.status);

  return (
    <section className="panel order-payment-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">پرداخت امن آدرینا</span>
          <h2>پرداخت سفارش</h2>
          <p>مبلغ قابل پرداخت: <strong>{toman(payment?.amount ?? amount)}</strong></p>
        </div>
        {payment && <span className={`payment-state-chip payment-state-chip--${payment.status.toLowerCase()}`}>{paymentStatusLabel[payment.status] ?? 'وضعیت نامشخص'}</span>}
      </div>

      {hasQuoteItems ? (
        <div className="notice notice--info">بعد از نهایی شدن قیمت تمام خدمات استعلامی، امکان پرداخت فعال می‌شود.</div>
      ) : paymentIsApproved ? (
        <div className="payment-success-state">
          <ShieldCheck size={25} />
          <div><strong>پرداخت با موفقیت تأیید شده است.</strong><p>مبلغ {toman(payment.amount)} دریافت شده است. {payment.providerReference ? `کد پیگیری: ${payment.providerReference}` : ''}</p></div>
        </div>
      ) : payment?.status === 'AWAITING_REVIEW' ? (
        <div className="notice notice--info">رسید شما ثبت شده و در صف بررسی مدیر است. تا اعلام نتیجه، نیازی به پرداخت مجدد نیست.</div>
      ) : payment?.method === 'ZARINPAL' && payment.status === 'PENDING' ? (
        <div className="payment-pending-state">
          <p>پرداخت آنلاین تکمیل نشده است. در صورت لغو یا بروز مشکل می‌توانید دوباره تلاش کنید.</p>
          <button className="btn btn-primary" disabled={loading || !zarinpalConfigured} onClick={() => choose('ZARINPAL')}>{loading && <LoaderCircle size={16} className="spin" />} تلاش مجدد برای پرداخت</button>
        </div>
      ) : canSendReceipt ? (
        <div className="payment-card-transfer">
          {cardToCardConfigured ? (
            <div className="card-payment-box__card">
              <span>{card.bankName}</span>
              <strong dir="ltr">{card.cardNumber.replace(/(.{4})/g, '$1 ').trim()}</strong>
              <div>
                <span>به نام {card.cardHolder}</span>
                <button type="button" className="mini-button" onClick={() => navigator.clipboard.writeText(card.cardNumber)}><Copy size={14} /> کپی شماره کارت</button>
              </div>
            </div>
          ) : (
            <div className="notice notice--danger">اطلاعات کارت مقصد هنوز تنظیم نشده است. لطفاً برای تکمیل پرداخت با پشتیبانی آدرینا تماس بگیرید.</div>
          )}
          {payment.adminNote && <div className="notice notice--danger">علت رد رسید: {payment.adminNote}</div>}
          {cardToCardConfigured && (
            <form onSubmit={submitReceipt} className="form-grid">
              <label className="form-field"><span>شماره پیگیری واریز</span><input dir="ltr" required minLength={4} maxLength={80} value={reference} onChange={(event) => setReference(event.target.value)} /></label>
              <label className="form-field"><span>نام واریزکننده</span><input required minLength={2} maxLength={120} value={payerName} onChange={(event) => setPayerName(event.target.value)} /></label>
              <label className="form-field form-field--full"><span>لینک تصویر رسید <small>اختیاری</small></span><input dir="ltr" type="url" value={receiptUrl} onChange={(event) => setReceiptUrl(event.target.value)} placeholder="https://..." /></label>
              {error && <p className="form-error form-field--full">{error}</p>}
              <div className="form-field--full"><button className="btn btn-primary" disabled={loading}>{loading && <LoaderCircle size={16} className="spin" />} ارسال رسید برای بررسی</button></div>
            </form>
          )}
        </div>
      ) : amount <= 0 ? (
        <div className="notice notice--info">مبلغی برای پرداخت ثبت نشده است.</div>
      ) : (
        <>
          <div className="payment-method-options">
            {cardToCardConfigured && <button className="payment-method-option" disabled={loading} onClick={() => choose('CARD_TO_CARD')}><span><Wallet size={20} /></span><div><strong>کارت‌به‌کارت</strong><small>ثبت رسید و تأیید توسط مدیر</small></div></button>}
            {zarinpalConfigured && <button className="payment-method-option" disabled={loading} onClick={() => choose('ZARINPAL')}><span><CreditCard size={20} /></span><div><strong>پرداخت آنلاین زرین‌پال</strong><small>پرداخت مستقیم از طریق درگاه بانکی</small></div></button>}
          </div>
          {!cardToCardConfigured && !zarinpalConfigured && <div className="notice notice--danger">در حال حاضر روش پرداختی فعال نیست. اطلاعات کارت مقصد و تنظیمات درگاه هنوز کامل نشده‌اند؛ لطفاً با پشتیبانی آدرینا تماس بگیرید.</div>}
          {(!cardToCardConfigured || !zarinpalConfigured) && (cardToCardConfigured || zarinpalConfigured) && <p className="payment-setup-hint">بعضی روش‌های پرداخت موقتاً غیرفعال هستند.</p>}
          {error && <p className="form-error">{error}</p>}
          {loading && <p className="payment-loading"><LoaderCircle size={16} className="spin" /> در حال آماده‌سازی پرداخت...</p>}
        </>
      )}
    </section>
  );
}
