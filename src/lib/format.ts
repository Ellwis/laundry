export const formatToman = (value: number): string =>
  `${new Intl.NumberFormat('fa-IR').format(value)} تومان`;

export const formatDate = (value: Date | string): string =>
  new Intl.DateTimeFormat('fa-IR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(value));

export const formatCompactNumber = (value: number): string =>
  new Intl.NumberFormat('fa-IR', { notation: 'compact' }).format(value);
