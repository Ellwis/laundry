'use client';

import { Check, Loader2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { adminService } from '@/services/admin.service';

export function PaymentReviewActions({ paymentId, onSuccess }: { readonly paymentId: string; readonly onSuccess?: () => void | Promise<void> }) {
  const [note, setNote] = useState(''); const [loading, setLoading] = useState<'APPROVE' | 'REJECT' | null>(null); const [error, setError] = useState<string>();
  const review = async (decision: 'APPROVE' | 'REJECT') => { setLoading(decision); setError(undefined); try { await adminService.reviewPayment(paymentId, { decision, adminNote: note }); await onSuccess?.(); } catch (err) { setError(err instanceof Error ? err.message : 'خطایی رخ داد.'); } finally { setLoading(null); } };
  const submit = (event: FormEvent) => event.preventDefault();
  return <form onSubmit={submit} className="payment-review-form"><label className="form-field"><span>یادداشت ادمین <small>برای رد رسید علت را بنویسید</small></span><textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></label>{error && <p className="form-error">{error}</p>}<div><button type="button" className="btn btn--success" disabled={Boolean(loading)} onClick={() => review('APPROVE')}>{loading === 'APPROVE' ? <Loader2 className="spin" size={16} /> : <Check size={16} />} تأیید پرداخت</button><button type="button" className="btn btn--danger" disabled={Boolean(loading)} onClick={() => review('REJECT')}>{loading === 'REJECT' ? <Loader2 className="spin" size={16} /> : <X size={16} />} رد رسید</button></div></form>;
}
