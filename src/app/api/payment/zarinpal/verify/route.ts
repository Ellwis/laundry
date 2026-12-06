import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyZarinpalPayment, isZarinpalVerifySuccess } from '@/lib/payments/zarinpal';

function resultRedirect(request: NextRequest, state: string, orderId?: string) {
  const url = new URL(orderId ? `/dashboard/orders/${orderId}` : '/dashboard/orders', request.url);
  url.searchParams.set('payment', state);
  return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
  const authority = request.nextUrl.searchParams.get('Authority');
  const status = request.nextUrl.searchParams.get('Status');
  if (!authority) return resultRedirect(request, 'failed');
  const payment = await prisma.payment.findUnique({ where: { authority }, select: { id: true, orderId: true, amount: true, status: true } });
  if (!payment) return resultRedirect(request, 'not-found');
  if (payment.status === 'APPROVED') return resultRedirect(request, 'success', payment.orderId);
  if (status !== 'OK') {
    await prisma.$transaction(async (tx) => {
      const changed = await tx.payment.updateMany({ where: { id: payment.id, status: 'PENDING' }, data: { status: 'CANCELLED' } });
      if (changed.count === 1) await tx.order.updateMany({ where: { id: payment.orderId, paymentStatus: { not: 'PAID' } }, data: { paymentStatus: 'UNPAID' } });
    });
    return resultRedirect(request, 'cancelled', payment.orderId);
  }
  try {
    const verification = await verifyZarinpalPayment(authority, payment.amount);
    if (!isZarinpalVerifySuccess(verification.code) || (verification.code === 100 && !verification.ref_id)) {
      await prisma.$transaction(async (tx) => {
        const changed = await tx.payment.updateMany({ where: { id: payment.id, status: 'PENDING' }, data: { status: 'FAILED', adminNote: `Zarinpal verify code: ${verification.code}` } });
        if (changed.count === 1) await tx.order.updateMany({ where: { id: payment.orderId, paymentStatus: { not: 'PAID' } }, data: { paymentStatus: 'UNPAID' } });
      });
      return resultRedirect(request, 'failed', payment.orderId);
    }
    await prisma.$transaction(async (tx) => {
      const changed = await tx.payment.updateMany({
        where: { id: payment.id, status: 'PENDING' },
        data: { status: 'APPROVED', providerReference: verification.ref_id ? String(verification.ref_id) : undefined, verifiedAt: new Date() },
      });
      if (changed.count === 1) await tx.order.update({ where: { id: payment.orderId }, data: { paymentStatus: 'PAID' } });
    });
    const finalPayment = await prisma.payment.findUnique({ where: { id: payment.id }, select: { status: true } });
    return resultRedirect(request, finalPayment?.status === 'APPROVED' ? 'success' : 'failed', payment.orderId);
  } catch {
    return resultRedirect(request, 'verification-error', payment.orderId);
  }
}
