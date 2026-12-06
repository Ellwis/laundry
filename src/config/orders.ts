export const orderStatusMeta = {
  PENDING_PAYMENT: { label: 'در انتظار پرداخت', tone: 'warning' },
  PAYMENT_REVIEW: { label: 'در انتظار تأیید پرداخت', tone: 'info' },
  PAID: { label: 'پرداخت تأیید شده', tone: 'success' },
  IN_PROGRESS: { label: 'در حال اجرا', tone: 'brand' },
  WAITING_FOR_CONTENT: { label: 'در انتظار محتوای مشتری', tone: 'warning' },
  REVIEW: { label: 'بازبینی نهایی', tone: 'info' },
  READY: { label: 'آماده تحویل', tone: 'success' },
  DELIVERED: { label: 'تحویل شده', tone: 'neutral' },
  CANCELLED: { label: 'لغو شده', tone: 'danger' },
} as const;

export const paymentMethodMeta = {
  ONLINE: 'درگاه بانکی',
  ZARINPAL: 'زرین‌پال',
  CARD_TO_CARD: 'کارت به کارت',
  SNAPP_PAY: 'اسنپ‌پی',
  DIGI_PAY: 'دیجی‌پی',
} as const;

export const paymentStatusMeta = {
  PENDING: 'در انتظار شروع پرداخت',
  AWAITING_RECEIPT: 'در انتظار ثبت رسید',
  AWAITING_REVIEW: 'در انتظار بررسی رسید',
  APPROVED: 'تأیید شده',
  REJECTED: 'رد شده',
  FAILED: 'ناموفق',
  CANCELLED: 'لغو شده',
} as const;
