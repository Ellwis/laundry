import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { z, ZodError } from 'zod';
import { getSessionUser } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { prisma } from '@/lib/prisma';

const quoteSchema = z.object({
  unitPrice: z.number().int().min(1).max(1_000_000_000),
});

type RouteContext = { params: Promise<{ id: string; itemId: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return apiError(403, 'FORBIDDEN', 'دسترسی مدیر سیستم لازم است.');

  try {
    const { id, itemId } = await context.params;
    const input = quoteSchema.parse(await request.json());
    const result = await prisma.$transaction(async (transaction) => {
      const order = await transaction.order.findUnique({
        where: { id },
        select: { id: true, subtotal: true, deliveryFee: true, discount: true },
      });
      if (!order) return { kind: 'ORDER_NOT_FOUND' as const };

      const item = await transaction.orderItem.findFirst({
        where: { id: itemId, orderId: id },
        select: { id: true, quantity: true, requiresQuote: true },
      });
      if (!item) return { kind: 'ITEM_NOT_FOUND' as const };
      if (!item.requiresQuote) return { kind: 'ALREADY_QUOTED' as const };

      const itemTotal = input.unitPrice * item.quantity;
      if (!Number.isSafeInteger(itemTotal)) return { kind: 'INVALID_TOTAL' as const };

      const otherItems = await transaction.orderItem.findMany({
        where: { orderId: id, id: { not: itemId } },
        select: { total: true },
      });
      const subtotal = otherItems.reduce((sum, current) => sum + current.total, itemTotal);
      const gross = subtotal + order.deliveryFee;
      if (!Number.isSafeInteger(gross) || order.discount > gross) return { kind: 'INVALID_TOTAL' as const };

      const updatedItem = await transaction.orderItem.updateMany({
        where: { id: itemId, orderId: id, requiresQuote: true },
        data: {
          unitPrice: input.unitPrice,
          total: itemTotal,
          requiresQuote: false,
          quotedAt: new Date(),
          quotedBy: user.id,
        },
      });
      if (updatedItem.count !== 1) return { kind: 'ALREADY_QUOTED' as const };

      const updatedOrder = await transaction.order.update({
        where: { id },
        data: { subtotal, total: gross - order.discount },
        select: { id: true, subtotal: true, total: true },
      });
      return { kind: 'UPDATED' as const, order: updatedOrder };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    if (result.kind === 'ORDER_NOT_FOUND') return apiError(404, 'ORDER_NOT_FOUND', 'سفارش پیدا نشد.');
    if (result.kind === 'ITEM_NOT_FOUND') return apiError(404, 'ORDER_ITEM_NOT_FOUND', 'قلم سفارش پیدا نشد.');
    if (result.kind === 'ALREADY_QUOTED') return apiError(409, 'QUOTE_ALREADY_SET', 'برای این خدمت قبلاً قیمت ثبت شده است.');
    if (result.kind === 'INVALID_TOTAL') return apiError(422, 'INVALID_QUOTE_TOTAL', 'مبلغ نهایی سفارش معتبر نیست.');
    return NextResponse.json({ data: result.order });
  } catch (error) {
    if (error instanceof ZodError) return apiError(422, 'VALIDATION_ERROR', 'مبلغ اعلام‌شده معتبر نیست.', error.flatten());
    if ((error as { code?: string })?.code === 'P2034') return apiError(409, 'QUOTE_CONFLICT', 'قیمت این خدمت هم‌زمان تغییر کرده است؛ صفحه را تازه‌سازی کنید.');
    return apiError(500, 'QUOTE_UPDATE_FAILED', 'ثبت قیمت خدمت انجام نشد.');
  }
}
