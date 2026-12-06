import { NextRequest, NextResponse } from 'next/server';
import { z, ZodError } from 'zod';
import { getSessionUser } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { prisma } from '@/lib/prisma';
import { canSubmitReceipt } from '@/lib/payments/payment-status';

const schema = z.object({
  transactionReference: z.string().trim().min(4).max(80),
  payerName: z.string().trim().min(2).max(120),
  receiptUrl: z.union([z.literal(''), z.string().url().max(600)]).optional(),
});

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return apiError(401, 'UNAUTHENTICATED', 'ابتدا وارد حساب کاربری شوید.');
  try {
    const { id } = await context.params;
    const input = schema.parse(await request.json());
    const payment = await prisma.payment.findFirst({ where: { id, order: { userId: user.id } }, select: { id: true, orderId: true, status: true, method: true } });
    if (!payment) return apiError(404, 'PAYMENT_NOT_FOUND', 'پرداخت پیدا نشد.');
    if (payment.method !== 'CARD_TO_CARD' || !canSubmitReceipt(payment.status)) {
      return apiError(409, 'PAYMENT_NOT_EDITABLE', 'این پرداخت امکان ثبت یا اصلاح رسید ندارد.');
    }
    const updated = await prisma.$transaction(async (tx) => {
      const changed = await tx.payment.updateMany({
        where: { id, status: payment.status },
        data: { status: 'AWAITING_REVIEW', transactionReference: input.transactionReference, payerName: input.payerName, receiptUrl: input.receiptUrl || null, adminNote: null },
      });
      if (changed.count !== 1) return false;
      await tx.order.update({ where: { id: payment.orderId }, data: { paymentStatus: 'PENDING' } });
      return true;
    });
    if (!updated) return apiError(409, 'PAYMENT_CONFLICT', 'وضعیت پرداخت تغییر کرده؛ صفحه را تازه‌سازی کنید.');
    return NextResponse.json({ data: { id, status: 'AWAITING_REVIEW' } });
  } catch (error) {
    if (error instanceof ZodError) return apiError(422, 'VALIDATION_ERROR', 'اطلاعات رسید معتبر نیست.', error.flatten());
    return apiError(500, 'RECEIPT_SUBMIT_FAILED', 'ثبت رسید انجام نشد.');
  }
}
