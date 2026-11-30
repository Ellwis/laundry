import { z } from 'zod';

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
  NEXT_PUBLIC_ONLINE_PAYMENT_ENABLED: z.enum(['true', 'false']).default('false'),
  NEXT_PUBLIC_SNAPP_PAY_ENABLED: z.enum(['true', 'false']).default('false'),
  NEXT_PUBLIC_DIGI_PAY_ENABLED: z.enum(['true', 'false']).default('false'),
});

const parsedEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_ONLINE_PAYMENT_ENABLED: process.env.NEXT_PUBLIC_ONLINE_PAYMENT_ENABLED,
  NEXT_PUBLIC_SNAPP_PAY_ENABLED: process.env.NEXT_PUBLIC_SNAPP_PAY_ENABLED,
  NEXT_PUBLIC_DIGI_PAY_ENABLED: process.env.NEXT_PUBLIC_DIGI_PAY_ENABLED,
});

export const env = parsedEnv;

export const paymentAvailability = {
  CARD_TO_CARD: true,
  ONLINE: env.NEXT_PUBLIC_ONLINE_PAYMENT_ENABLED === 'true',
  SNAPP_PAY: env.NEXT_PUBLIC_SNAPP_PAY_ENABLED === 'true',
  DIGI_PAY: env.NEXT_PUBLIC_DIGI_PAY_ENABLED === 'true',
} as const;
