import { z } from 'zod';

export const iranPhoneSchema = z
  .string()
  .trim()
  .regex(/^09\d{9}$/, 'شماره موبایل باید با 09 شروع شود و 11 رقم باشد.');

export const requestOtpSchema = z.object({ phone: iranPhoneSchema });

export const verifyOtpSchema = z.object({
  phone: iranPhoneSchema,
  code: z.string().regex(/^\d{5}$/, 'کد ورود باید 5 رقم باشد.'),
});

export const createOrderSchema = z.object({
  templateSlug: z.string().min(1),
  addonSlugs: z.array(z.string()).max(12),
  paymentMethod: z.enum(['ONLINE', 'CARD_TO_CARD', 'SNAPP_PAY', 'DIGI_PAY']),
  businessName: z.string().trim().max(120).optional(),
  customerNotes: z.string().trim().max(1200).optional(),
});

export const updateProfileSchema = z.object({
  firstName: z.string().trim().max(60),
  lastName: z.string().trim().max(80),
  email: z.union([z.literal(''), z.string().trim().email('ایمیل معتبر نیست.').max(160)]),
  businessName: z.string().trim().max(120),
});

export const submitCardReceiptSchema = z.object({
  transactionReference: z.string().trim().min(4, 'شماره پیگیری را وارد کنید.').max(80),
  payerName: z.string().trim().min(2, 'نام واریزکننده را وارد کنید.').max(120),
  receiptUrl: z.union([z.literal(''), z.string().trim().url('آدرس رسید معتبر نیست.').max(600)]).optional(),
});

export const reviewPaymentSchema = z.object({
  decision: z.enum(['APPROVE', 'REJECT']),
  adminNote: z.string().trim().max(500).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'PENDING_PAYMENT',
    'PAYMENT_REVIEW',
    'PAID',
    'IN_PROGRESS',
    'WAITING_FOR_CONTENT',
    'REVIEW',
    'READY',
    'DELIVERED',
    'CANCELLED',
  ]),
  note: z.string().trim().max(500).optional(),
});
