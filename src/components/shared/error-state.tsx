interface Props {
  readonly message: string;
  readonly actionLabel?: string;
  readonly onRetry?: () => void | Promise<void>;
}

export function ErrorState({ message, actionLabel = 'تلاش دوباره', onRetry }: Props) {
  return (
    <div className="panel empty-inline empty-inline--error">
      <strong>خطا در دریافت اطلاعات</strong>
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn--secondary" onClick={() => void onRetry()}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
