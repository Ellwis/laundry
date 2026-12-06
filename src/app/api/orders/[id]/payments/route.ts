import { NextRequest, NextResponse } from 'next/server';
import { z, ZodError } from 'zod';
import { getSessionUser } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { prisma } from '@/lib/prisma';
import { requestZarinpalPayment } from '@/lib/payments/zarinpal';

const schema = z.object({ method: z.enum(['CARD_TO_CARD', 'ZARINPAL']) });

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return apiError(401, 'UNAUTHENTICATED', 'ابتدا وارد حساب کاربری شوید.');
  try {
    const { id } = await context.params;
    const { method } = schema.parse(await request.json());
    const order = await prisma.order.findFirst({
      where: { id, userId: user.id },
      include: { items: { select: { requiresQuote: true } }, payments: { orderBy: { createdAt: 'desc' }, take: 1 } },
    });
    if (!order) return apiError(404, 'ORDER_NOT_FOUND', 'سفارش پیدا نشد.');
    if (order.total <= 0 || order.items.some((item) => item.requiresQuote)) {
      return apiError(409, 'ORDER_NOT_PAYABLE', 'تا زمان نهایی شدن قیمت تمام خدمات، امکان پرداخت وجود ندارد.');
    }
    if (order.paymentStatus === 'PAID') return apiError(409, 'ALREADY_PAID', 'این سفارش قبلاً پرداخت شده است.');
    const latest = order.payments[0];
    if (latest?.status === 'AWAITING_REVIEW' || latest?.status === 'PENDING') {
      return apiError(409, 'PAYMENT_IN_PROGRESS', 'یک پرداخت برای این سفارش در حال انجام یا بررسی است.');
    }

    const payment = await prisma.payment.create({
      data: { orderId: order.id, method, status: method === 'CARD_TO_CARD' ? 'AWAITING_RECEIPT' : 'PENDING', amount: order.total },
    });
    if (method === 'CARD_TO_CARD') {
      await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: 'UNPAID' } });
      return NextResponse.json({ data: { paymentId: payment.id, method, status: payment.status } }, { status: 201 });
    }

    try {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL;
      if (!appUrl) throw new Error('NEXT_PUBLIC_APP_URL is not configured');
      const result = await requestZarinpalPayment({
        amountToman: payment.amount,
        callbackUrl: new URL('/api/payment/zarinpal/verify', appUrl).toString(),
        description: `پرداخت سفارش ${order.orderNumber} آدرینا`,
        mobile: user.phone,
      });
      await prisma.$transaction([
        prisma.payment.update({ where: { id: payment.id }, data: { authority: result.authority } }),
        prisma.order.update({ where: { id: order.id }, data: { paymentStatus: 'PENDING' } }),
      ]);
      return NextResponse.json({ data: { paymentId: payment.id, redirectUrl: result.redirectUrl } }, { status: 201 });
    } catch (error) {
      await prisma.$transaction([
        prisma.payment.update({ where: { id: payment.id }, data: { status: 'FAILED', adminNote: error instanceof Error ? error.message.slice(0, 500) : 'Gateway request failed' } }),
        prisma.order.updateMany({ where: { id: order.id, paymentStatus: { not: 'PAID' } }, data: { paymentStatus: 'UNPAID' } }),
      ]);
      return apiError(502, 'GATEWAY_REQUEST_FAILED', 'ارتباط با درگاه پرداخت برقرار نشد. دوباره تلاش کنید.');
    }
  } catch (error) {
    if (error instanceof ZodError) return apiError(422, 'VALIDATION_ERROR', 'روش پرداخت معتبر نیست.', error.flatten());
    return apiError(500, 'PAYMENT_CREATE_FAILED', 'شروع پرداخت با خطا مواجه شد.');
  }
}
