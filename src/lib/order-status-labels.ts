export const orderStatusLabels: Record<string, string> = {
  PENDING: 'ثبت شده',
  CONFIRMED: 'تأیید شده',
  PICKED_UP: 'تحویل گرفته شده',
  PROCESSING: 'در حال شست‌وشو',
  READY_FOR_DELIVERY: 'آماده تحویل',
  DELIVERED: 'تحویل شده',
  CANCELLED: 'لغو شده',
};

export function getOrderStatusLabel(status: string): string {
  return orderStatusLabels[status] ?? 'وضعیت نامشخص';
}
