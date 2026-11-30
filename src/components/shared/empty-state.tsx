interface Props {
  readonly title: string;
  readonly description: string;
}

export function EmptyState({ title, description }: Props) {
  return (
    <div className="panel empty-inline">
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  );
}
