import { orderStatusMeta } from '@/config/orders';

type Status = keyof typeof orderStatusMeta;

export function StatusBadge({ status }: { readonly status: string }) {
  const meta = orderStatusMeta[status as Status] ?? { label: status, tone: 'neutral' };
  return <span className={`status-badge status-badge--${meta.tone}`}>{meta.label}</span>;
}
