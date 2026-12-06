import { NextRequest, NextResponse } from 'next/server';
import { z, ZodError } from 'zod';
import { getSessionUser } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { prisma } from '@/lib/prisma';
import { requestZarinpalPayment } from '@/lib/payments/zarinpal';
import { isPaymentInProgress } from '@/lib/payments/payment-status';

const schema = z.object({ method: z.enum(['CARD_TO_CARD', 'ZARINPAL']) });

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return apiError(401, 'UNAUTHENTICATED', 'ابتدا وارد حساب کاربری شوید.');

  try {
    const { id } = await context.params;
    const { method } = schema.parse(await request.json());
    if (method === 'CARD_TO_CARD' && ![process.env.CARD_TO_CARD_BANK_NAME, process.env.CARD_TO_CARD_NUMBER, process.env.CARD_TO_CARD_HOLDER].every((value) => value?.trim())) {
      return apiError(503, 'CARD_PAYMENT_NOT_CONFIGURED', 'اطلاعات کارت مقصد هنوز توسط مدیریت تنظیم نشده است.');
    }
    if (method === 'ZARINPAL' && (!process.env.ZARINPAL_MERCHANT_ID?.trim() || !process.env.NEXT_PUBLIC_APP_URL?.trim())) {
      return apiError(503, 'GATEWAY_NOT_CONFIGURED', 'درگاه زرین‌پال هنوز به‌طور کامل پیکربندی نشده است.');
    }
    const order = await prisma.order.findFirst({
      where: { id, userId: user.id },
      include: { items: { select: { requiresQuote: true } } },
    });
    if (!order) return apiError(404, 'ORDER_NOT_FOUND', 'سفارش پیدا نشد.');
    if (order.total <= 0 || order.items.some((item) => item.requiresQuote)) {
      return apiError(409, 'ORDER_NOT_PAYABLE', 'تا زمان نهایی شدن قیمت تمام خدمات، امکان پرداخت وجود ندارد.');
    }
    if (order.paymentStatus === 'PAID') return apiError(409, 'ALREADY_PAID', 'این سفارش قبلاً پرداخت شده است.');

    // Reserve exactly one active payment per order. Serializable isolation prevents
    // two simultaneous requests from creating duplicate active payments.
    let payment;
    try {
      payment = await prisma.$transaction(async (tx) => {
        const activePayment = await tx.payment.findFirst({
          where: { orderId: order.id, status: { in: ['AWAITING_RECEIPT', 'AWAITING_REVIEW', 'PENDING'] } },
          select: { id: true, status: true },
        });
        if (activePayment && isPaymentInProgress(activePayment.status)) throw new Error('PAYMENT_IN_PROGRESS');
        return tx.payment.create({
          data: {
            orderId: order.id,
            method,
            status: method === 'CARD_TO_CARD' ? 'AWAITING_RECEIPT' : 'PENDING',
            amount: order.total,
          },
        });
      }, { isolationLevel: 'Serializable' });
    } catch (error) {
      if (error instanceof Error && error.message === 'PAYMENT_IN_PROGRESS') {
        return apiError(409, 'PAYMENT_IN_PROGRESS', 'برای این سفارش یک پرداخت فعال وجود دارد. ابتدا همان پرداخت را تکمیل کنید.');
      }
      if ((error as { code?: string })?.code === 'P2034') {
        return apiError(409, 'PAYMENT_CONFLICT', 'درخواست پرداخت هم‌زمان دیگری ثبت شده است. صفحه را تازه‌سازی کنید.');
      }
      throw error;
    }

    if (method === 'CARD_TO_CARD') {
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
    } catch {
      await prisma.payment.updateMany({
        where: { id: payment.id, status: 'PENDING' },
        data: { status: 'FAILED', adminNote: 'درخواست پرداخت از درگاه ناموفق بود. لطفاً تنظیمات درگاه را بررسی کنید.' },
      });
      return apiError(502, 'GATEWAY_REQUEST_FAILED', 'درگاه پرداخت در دسترس نیست یا تنظیمات آن کامل نشده است. با پشتیبانی تماس بگیرید.');
    }
  } catch (error) {
    if (error instanceof ZodError) return apiError(422, 'VALIDATION_ERROR', 'روش پرداخت معتبر نیست.', error.flatten());
    return apiError(500, 'PAYMENT_CREATE_FAILED', 'شروع پرداخت با خطا مواجه شد.');
  }
}
