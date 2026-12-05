import { NextRequest, NextResponse } from 'next/server';
import { z, ZodError } from 'zod';
import { getSessionUser } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { prisma } from '@/lib/prisma';
import { canTransitionOrderStatus, isLaundryOrderStatus } from '@/lib/order-status';

const statusSchema = z.object({ status: z.enum(['CONFIRMED','PICKED_UP','PROCESSING','READY_FOR_DELIVERY','DELIVERED','CANCELLED']), note: z.string().max(500).optional() });

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return apiError(403, 'FORBIDDEN', 'دسترسی مدیر سیستم لازم است.');

  try {
    const { id } = await context.params;
    const input = statusSchema.parse(await request.json());

    const result = await prisma.$transaction(async (transaction) => {
      const order = await transaction.order.findUnique({ where: { id }, select: { id: true, status: true } });
      if (!order) return { kind: 'NOT_FOUND' as const };

      // Prisma stores status as String, so validate the DB value before using it as LaundryOrderStatus.
      if (
        !isLaundryOrderStatus(order.status) ||
        !canTransitionOrderStatus(order.status, input.status)
      ) {
        return { kind: 'INVALID_TRANSITION' as const };
      }

      const changed = await transaction.order.updateMany({
        where: { id, status: order.status },
        data: { status: input.status },
      });
      if (changed.count !== 1) return { kind: 'CONFLICT' as const };

      await transaction.orderStatusHistory.create({
        data: {
          orderId: id,
          from: order.status,
          to: input.status,
          note: input.note,
          changedBy: user.id,
        },
      });

      const updated = await transaction.order.findUnique({ where: { id } });
      return { kind: 'UPDATED' as const, order: updated };
    });

    if (result.kind === 'NOT_FOUND') return apiError(404, 'ORDER_NOT_FOUND', 'سفارش پیدا نشد.');
    if (result.kind === 'INVALID_TRANSITION') return apiError(409, 'INVALID_STATUS_TRANSITION', 'تغییر وضعیت انتخاب‌شده مجاز نیست.');
    if (result.kind === 'CONFLICT') return apiError(409, 'ORDER_STATUS_CONFLICT', 'وضعیت سفارش هم‌زمان تغییر کرده است؛ صفحه را تازه‌سازی کنید.');

    return NextResponse.json({ data: result.order });
  } catch (error) {
    if (error instanceof ZodError) return apiError(422, 'VALIDATION_ERROR', 'وضعیت انتخاب‌شده معتبر نیست.', error.flatten());
    return apiError(500, 'STATUS_UPDATE_FAILED', 'تغییر وضعیت سفارش انجام نشد.');
  }
}
