import type { LucideIcon } from 'lucide-react';

interface Props {
  readonly label: string;
  readonly value: string;
  readonly description?: string;
  readonly icon: LucideIcon;
  readonly accent?: 'brand' | 'success' | 'warning' | 'info';
}

export function MetricCard({ label, value, description, icon: Icon, accent = 'brand' }: Props) {
  return (
    <article className="metric-card">
      <span className={`metric-card__icon metric-card__icon--${accent}`}><Icon size={21} /></span>
      <div><span>{label}</span><strong>{value}</strong>{description && <small>{description}</small>}</div>
    </article>
  );
}
