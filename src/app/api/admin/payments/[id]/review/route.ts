import { NextRequest, NextResponse } from 'next/server';
import { z, ZodError } from 'zod';
import { getSessionUser } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { prisma } from '@/lib/prisma';
import { canReviewCardPayment } from '@/lib/payments/payment-status';

const schema = z.object({ decision: z.enum(['APPROVE', 'REJECT']), adminNote: z.string().trim().max(500).optional() }).refine(
  (input) => input.decision !== 'REJECT' || (input.adminNote?.length ?? 0) >= 5,
  { message: 'برای رد رسید، دلیل حداقل ۵ کاراکتری وارد کنید.', path: ['adminNote'] },
);

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return apiError(403, 'FORBIDDEN', 'دسترسی مدیر سیستم لازم است.');
  try {
    const { id } = await context.params;
    const input = schema.parse(await request.json());
    const result = await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({ where: { id }, select: { id: true, orderId: true, method: true, status: true } });
      if (!payment) return 'NOT_FOUND';
      if (!canReviewCardPayment(payment.method, payment.status)) return 'CONFLICT';
      const nextStatus = input.decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';
      const changed = await tx.payment.updateMany({
        where: { id, status: 'AWAITING_REVIEW' },
        data: { status: nextStatus, reviewedById: user.id, reviewedAt: new Date(), adminNote: input.adminNote ?? null },
      });
      if (changed.count !== 1) return 'CONFLICT';
      if (input.decision === 'APPROVE') await tx.order.update({ where: { id: payment.orderId }, data: { paymentStatus: 'PAID' } });
      else await tx.order.update({ where: { id: payment.orderId }, data: { paymentStatus: 'UNPAID' } });
      return nextStatus;
    });
    if (result === 'NOT_FOUND') return apiError(404, 'PAYMENT_NOT_FOUND', 'پرداخت پیدا نشد.');
    if (result === 'CONFLICT') return apiError(409, 'PAYMENT_REVIEW_CONFLICT', 'این پرداخت دیگر در انتظار بررسی نیست.');
    return NextResponse.json({ data: { id, status: result } });
  } catch (error) {
    if (error instanceof ZodError) return apiError(422, 'VALIDATION_ERROR', 'تصمیم بررسی معتبر نیست.', error.flatten());
    return apiError(500, 'PAYMENT_REVIEW_FAILED', 'بررسی پرداخت انجام نشد.');
  }
}
