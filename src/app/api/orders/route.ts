import { randomBytes } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { getSessionUser } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { createOrderSchema } from '@/lib/server/schemas';
import { prisma } from '@/lib/prisma';
import { calculateOrderTotals } from '@/lib/order-pricing';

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
  try {
    const input = createOrderSchema.parse(await request.json());
    const address = await prisma.address.findFirst({ where: { id: input.addressId, userId: user.id } });
    if (!address) return apiError(404, 'ADDRESS_NOT_FOUND', 'آدرس انتخاب‌شده پیدا نشد.');

    const ids = [...new Set(input.items.map((item) => item.serviceId))];
    const services = await prisma.service.findMany({ where: { id: { in: ids }, isActive: true } });
    if (services.length !== ids.length) return apiError(422, 'INVALID_SERVICE', 'یکی از خدمات انتخاب‌شده معتبر نیست.');
    if (services.some((service) => service.basePrice <= 0)) return apiError(422, 'QUOTE_REQUIRED', 'هزینه یکی از خدمات پس از بررسی لباس اعلام می‌شود؛ لطفاً برای ثبت آن با پشتیبانی تماس بگیرید.');

    const items = input.items.map((item) => {
      const service = services.find((candidate) => candidate.id === item.serviceId)!;
      return { serviceId: service.id, quantity: item.quantity, unitPrice: service.basePrice, total: service.basePrice * item.quantity };
    });
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const totals = calculateOrderTotals(subtotal);
    const order = await prisma.order.create({
      data: {
        orderNumber: `LL-${Date.now().toString().slice(-8)}-${randomBytes(2).toString('hex').toUpperCase()}`,
        userId: user.id, addressId: address.id, pickupAt: new Date(input.pickupAt),
        deliveryAt: input.deliveryAt ? new Date(input.deliveryAt) : null,
        pickupInstructions: input.pickupInstructions, customerNote: input.customerNote,
        ...totals,
        items: { create: items },
        statusHistory: { create: { to: 'PENDING', note: 'سفارش توسط مشتری ثبت شد.', changedBy: user.id } },
      },
      include: { items: { include: { service: true } }, address: true },
    });
    return NextResponse.json({ data: order }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) return apiError(422, 'VALIDATION_ERROR', 'اطلاعات سفارش معتبر نیست.', error.flatten());
    return apiError(500, 'ORDER_CREATE_FAILED', 'ثبت سفارش با خطا مواجه شد.');
  }
}
