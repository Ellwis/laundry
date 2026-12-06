'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Loader2 } from 'lucide-react';

export function QuotePriceForm({ orderId, itemId }: { readonly orderId: string; readonly itemId: string }) {
  const router = useRouter();
  const [unitPrice, setUnitPrice] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/orders/${orderId}/items/${itemId}/quote`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ unitPrice: Number(unitPrice) }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'ثبت قیمت انجام نشد.');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'خطای نامشخص');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="quote-price-form" onSubmit={submit}>
      <label className="form-field">
        <span>قیمت هر واحد (تومان)</span>
        <input type="number" min="1" max="1000000000" step="1" required value={unitPrice} onChange={(event) => setUnitPrice(event.target.value)} />
      </label>
      {error && <p className="form-error">{error}</p>}
      <button type="submit" className="btn btn--primary" disabled={saving || !unitPrice}>
        {saving ? <Loader2 size={16} className="spin" /> : <Check size={16} />}
        ثبت قیمت خدمت
      </button>
    </form>
  );
}
