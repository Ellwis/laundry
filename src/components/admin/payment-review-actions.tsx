'use client';
import { Check, Loader2, X } from 'lucide-react';
import { useState } from 'react';

export function PaymentReviewActions({ paymentId, onSuccess }: { readonly paymentId: string; readonly onSuccess?: () => void | Promise<void> }) {
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  async function review(decision: 'APPROVE' | 'REJECT') {
    if (decision === 'REJECT' && note.trim().length < 5) {
      setError('برای رد رسید، دلیل حداقل ۵ کاراکتری وارد کنید.');
      return;
    }
    setLoading(true); setError('');
    try {
      const response = await fetch(`/api/admin/payments/${paymentId}/review`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ decision, adminNote: note }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'بررسی پرداخت انجام نشد.');
      await onSuccess?.();
      window.location.reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'خطای ناشناخته'); }
    finally { setLoading(false); }
  }
  return <div className="payment-review-form"><label className="form-field"><span>یادداشت مدیر</span><textarea rows={2} value={note} onChange={e => setNote(e.target.value)} /></label>{error && <p className="form-error">{error}</p>}<div><button type="button" className="btn btn--success" disabled={loading} onClick={() => review('APPROVE')}>{loading ? <Loader2 className="spin" size={16} /> : <Check size={16} />} تأیید پرداخت</button><button type="button" className="btn btn--danger" disabled={loading} onClick={() => review('REJECT')}><X size={16} /> رد رسید</button></div></div>;
}
