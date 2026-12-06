import { getOrderStatusLabel } from '@/lib/order-status-labels';

type StatusTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';
const statusTones: Record<string, StatusTone> = {
  PENDING: 'warning', CONFIRMED: 'info', PICKED_UP: 'info', PROCESSING: 'info',
  READY_FOR_DELIVERY: 'warning', DELIVERED: 'success', CANCELLED: 'danger',
};

export function StatusBadge({ status }: { readonly status: string }) {
  return <span className={`status-badge status-badge--${statusTones[status] ?? 'neutral'}`}>{getOrderStatusLabel(status)}</span>;
}
