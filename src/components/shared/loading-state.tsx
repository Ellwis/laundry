import { Loader2 } from 'lucide-react';

export function LoadingState({ message = 'در حال دریافت اطلاعات...' }: { readonly message?: string }) {
  return (
    <div className="panel empty-inline">
      <Loader2 size={18} className="spin" />
      <span>{message}</span>
    </div>
  );
}
