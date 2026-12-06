'use client';

import { CheckCircle2, Loader2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { paymentService } from '@/services/payment.service';

interface Props {
  readonly paymentId: string;
  readonly card: { bankName: string; cardNumber: string; cardHolder: string };
}

export function CardReceiptForm({ paymentId, card }: Props) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError(undefined); setLoading(true);
    try {
      await paymentService.submitCardToCardReceipt(paymentId, {});
      setDone(true);
      window.setTimeout(() => window.location.reload(), 900);
    } catch (err) { setError(err instanceof Error ? err.message : 'خطایی رخ داد.'); }
    finally { setLoading(false); }
  };

  if (done) return <div className="notice notice--success"><CheckCircle2 size={18} /> اعلام پرداخت ثبت شد و برای بررسی ادمین ارسال شد.</div>;

  return (
    <div className="card-payment-box">
      <div className="card-payment-box__card"><span>{card.bankName}</span><strong dir="ltr">{card.cardNumber.replace(/(.{4})/g, '$1 ').trim()}</strong><div><span>به نام {card.cardHolder}</span></div></div>
      <form onSubmit={submit} className="form-grid">
        {error && <p className="form-error form-field--full">{error}</p>}
        <div className="form-field--full"><button className="btn btn--primary" disabled={loading}>{loading && <Loader2 size={16} className="spin" />} اعلام پرداخت</button></div>
      </form>
    </div>
  );
}
