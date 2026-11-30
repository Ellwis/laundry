'use client';

import { CheckCircle2, Copy, Loader2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { paymentService } from '@/services/payment.service';

interface Props {
  readonly paymentId: string;
  readonly card: { bankName: string; cardNumber: string; cardHolder: string };
  readonly initialReference?: string | null;
  readonly initialPayerName?: string | null;
}

export function CardReceiptForm({ paymentId, card, initialReference, initialPayerName }: Props) {
  const [reference, setReference] = useState(initialReference ?? '');
  const [payerName, setPayerName] = useState(initialPayerName ?? '');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError(undefined); setLoading(true);
    try {
      await paymentService.submitCardToCardReceipt(paymentId, { transactionReference: reference, payerName, receiptUrl });
      setDone(true);
      window.setTimeout(() => window.location.reload(), 900);
    } catch (err) { setError(err instanceof Error ? err.message : 'خطایی رخ داد.'); }
    finally { setLoading(false); }
  };

  if (done) return <div className="notice notice--success"><CheckCircle2 size={18} /> رسید ثبت شد و برای بررسی ادمین ارسال شد.</div>;

  return (
    <div className="card-payment-box">
      <div className="card-payment-box__card"><span>{card.bankName}</span><strong dir="ltr">{card.cardNumber.replace(/(.{4})/g, '$1 ').trim()}</strong><div><span>به نام {card.cardHolder}</span><button type="button" className="mini-button" onClick={() => navigator.clipboard.writeText(card.cardNumber)}><Copy size={14} /> کپی شماره کارت</button></div></div>
      <form onSubmit={submit} className="form-grid">
        <label className="form-field"><span>شماره پیگیری</span><input dir="ltr" value={reference} onChange={(event) => setReference(event.target.value)} placeholder="مثلاً 458221" required /></label>
        <label className="form-field"><span>نام واریزکننده</span><input value={payerName} onChange={(event) => setPayerName(event.target.value)} placeholder="نام صاحب کارت" required /></label>
        <label className="form-field form-field--full"><span>لینک تصویر رسید <small>اختیاری</small></span><input dir="ltr" value={receiptUrl} onChange={(event) => setReceiptUrl(event.target.value)} placeholder="https://..." /></label>
        {error && <p className="form-error form-field--full">{error}</p>}
        <div className="form-field--full"><button className="btn btn--primary" disabled={loading}>{loading && <Loader2 size={16} className="spin" />} ثبت رسید برای بررسی</button></div>
      </form>
    </div>
  );
}
