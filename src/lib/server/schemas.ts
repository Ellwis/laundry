import { z } from 'zod';

const iranPhone = /^09\d{9}$/;
export const registerSchema = z.object({
  firstName: z.string().trim().min(2, 'نام باید حداقل ۲ حرف باشد.').max(60),
  lastName: z.string().trim().min(2, 'نام خانوادگی باید حداقل ۲ حرف باشد.').max(60),
  phone: z.string().regex(iranPhone, 'شماره موبایل معتبر نیست.'),
  password: z.string().min(8, 'رمز عبور باید حداقل ۸ کاراکتر باشد.').max(72).refine((value) => new TextEncoder().encode(value).length <= 72, 'رمز عبور بیش از حد مجاز طولانی است.'),
});
export const loginSchema = z.object({
  phone: z.string().regex(iranPhone, 'شماره موبایل معتبر نیست.'),
  password: z.string().min(8).max(72).refine((value) => new TextEncoder().encode(value).length <= 72),
});
export const serviceSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(1000).default(''),
  category: z.enum(['LAUNDRY', 'DRY_CLEANING', 'IRONING', 'STAIN_REMOVAL', 'TAILORING', 'DYEING', 'HOME_TEXTILE']),
  basePrice: z.number().int().min(0).max(1_000_000_000),
  unit: z.string().trim().min(1).max(30).default('عدد'),
  image: z.string().trim().max(500).nullable().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(10000).default(0),
});

export const createOrderSchema = z.object({
  addressId: z.string().min(1),
  pickupAt: z.string().datetime().refine((value) => new Date(value).getTime() > Date.now(), 'زمان دریافت باید در آینده باشد.'),
  deliveryAt: z.string().datetime().optional(),
  pickupInstructions: z.string().max(500).optional(),
  customerNote: z.string().max(1000).optional(),
  items: z.array(z.object({ serviceId: z.string().min(1), quantity: z.number().int().min(1).max(100) })).min(1).max(50),
}).superRefine((value, context) => {
  if (value.deliveryAt && new Date(value.deliveryAt) <= new Date(value.pickupAt)) {
    context.addIssue({ code: 'custom', path: ['deliveryAt'], message: 'زمان تحویل باید بعد از زمان دریافت باشد.' });
  }
});
