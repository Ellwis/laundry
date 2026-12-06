import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'ADMIN') return apiError(403, 'FORBIDDEN', 'دسترسی مدیر سیستم لازم است.');
  const payments = await prisma.payment.findMany({
    include: { order: { select: { id: true, orderNumber: true, user: { select: { firstName: true, lastName: true, phone: true } } } } },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ data: payments });
}
