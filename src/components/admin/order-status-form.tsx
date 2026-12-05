'use client';

import { Loader2, RefreshCw } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { orderStatusMeta } from '@/config/orders';
import { adminService } from '@/services/admin.service';
import type { OrderStatus } from '@/types/order';

interface Props {
  readonly orderId: string;
  readonly currentStatus: OrderStatus;
  readonly onSuccess?: () => void | Promise<void>;
}

function isOrderStatus(value: string): value is OrderStatus {
  return Object.prototype.hasOwnProperty.call(orderStatusMeta, value);
}

export function OrderStatusForm({ orderId, currentStatus, onSuccess }: Props) {
  const [status, setStatus] = useState<OrderStatus>(currentStatus);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(undefined);

    try {
      await adminService.updateOrderStatus(orderId, { status, note });
      setNote('');
      await onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطایی رخ داد.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="admin-action-form">
      <label className="form-field">
        <span>وضعیت جدید</span>
        <select
          value={status}
          onChange={(event) => {
            if (isOrderStatus(event.target.value)) {
              setStatus(event.target.value);
            }
          }}
        >
          {Object.entries(orderStatusMeta).map(([value, meta]) => (
            <option key={value} value={value}>{meta.label}</option>
          ))}
        </select>
      </label>

      <label className="form-field">
        <span>یادداشت تغییر <small>اختیاری</small></span>
        <textarea
          rows={3}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="مثلاً اطلاعات پروژه دریافت شد"
        />
      </label>

      {error && <p className="form-error">{error}</p>}

      <button
        className="btn btn--primary btn--wide"
        disabled={loading || status === currentStatus}
      >
        {loading ? <Loader2 size={16} className="spin" /> : <RefreshCw size={16} />}
        ثبت تغییر وضعیت
      </button>
    </form>
  );
}
