import { randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { getSessionUser } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { createOrderSchema } from '@/lib/server/schemas';
import { prisma } from '@/lib/prisma';
import { buildOrderItems, calculateOrderTotals } from '@/lib/order-pricing';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return apiError(401, 'UNAUTHENTICATED', 'برای مشاهده سفارش‌ها وارد حساب شوید.');

  const orders = await prisma.order.findMany({
    where: user.role === 'ADMIN' ? {} : { userId: user.id },
    include: { items: { include: { service: true } }, address: true },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ data: orders });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return apiError(401, 'UNAUTHENTICATED', 'برای ثبت سفارش ابتدا وارد حساب شوید.');

  let idempotencyKey: string | null = null;
  try {
    const rawKey = request.headers.get('Idempotency-Key');
    if (rawKey && (rawKey.length > 128 || !/^[\w-]+$/.test(rawKey))) {
      return apiError(400, 'INVALID_IDEMPOTENCY_KEY', 'شناسه درخواست معتبر نیست.');
    }
    idempotencyKey = rawKey;

    const input = createOrderSchema.parse(await request.json());

    if (idempotencyKey) {
      const existingOrder = await prisma.order.findUnique({
        where: { userId_idempotencyKey: { userId: user.id, idempotencyKey } },
        include: { items: { include: { service: true } }, address: true },
      });
      if (existingOrder) return NextResponse.json({ data: existingOrder, replayed: true });
    }

    const address = await prisma.address.findFirst({
      where: { id: input.addressId, userId: user.id },
      select: { id: true },
    });
    if (!address) return apiError(404, 'ADDRESS_NOT_FOUND', 'آدرس انتخاب‌شده پیدا نشد.');

    const ids = [...new Set(input.items.map((item) => item.serviceId))];
    const services = await prisma.service.findMany({
      where: { id: { in: ids }, isActive: true },
      select: { id: true, basePrice: true },
    });
    if (services.length !== ids.length) {
      return apiError(422, 'INVALID_SERVICE', 'یکی از خدمات انتخاب‌شده معتبر نیست.');
    }

    const pricing = buildOrderItems(input.items, services);
    const totals = calculateOrderTotals(pricing.subtotal);
    const order = await prisma.order.create({
      data: {
        orderNumber: `LL-${Date.now().toString().slice(-8)}-${randomBytes(2).toString('hex').toUpperCase()}`,
        idempotencyKey,
        userId: user.id,
        addressId: address.id,
        pickupAt: new Date(input.pickupAt),
        deliveryAt: input.deliveryAt ? new Date(input.deliveryAt) : null,
        pickupInstructions: input.pickupInstructions,
        customerNote: input.customerNote,
        ...totals,
        items: { create: pricing.items },
        statusHistory: {
          create: {
            to: 'PENDING',
            note: pricing.hasQuoteItems
              ? 'سفارش ثبت شد؛ بخشی از خدمات نیازمند اعلام قیمت است.'
              : 'سفارش توسط مشتری ثبت شد.',
            changedBy: user.id,
          },
        },
      },
      include: { items: { include: { service: true } }, address: true },
    });
    return NextResponse.json({ data: order }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return apiError(422, 'VALIDATION_ERROR', 'اطلاعات سفارش معتبر نیست.', error.flatten());
    }

    if (idempotencyKey && (error as { code?: string })?.code === 'P2002') {
      const existingOrder = await prisma.order.findUnique({
        where: { userId_idempotencyKey: { userId: user.id, idempotencyKey } },
        include: { items: { include: { service: true } }, address: true },
      });
      if (existingOrder) return NextResponse.json({ data: existingOrder, replayed: true });
    }

    return apiError(500, 'ORDER_CREATE_FAILED', 'ثبت سفارش با خطا مواجه شد.');
  }
}
