import { NextRequest, NextResponse } from 'next/server';
import { z, ZodError } from 'zod';
import { getSessionUser } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { prisma } from '@/lib/prisma';

const addressSchema = z.object({
  title: z.string().trim().min(2).max(40), province: z.string().trim().min(2).max(50),
  city: z.string().trim().min(2).max(50), addressLine: z.string().trim().min(8).max(500),
  postalCode: z.string().trim().max(10).optional(),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return apiError(401, 'UNAUTHENTICATED', 'ابتدا وارد حساب شوید.');
  const addresses = await prisma.address.findMany({ where: { userId: user.id }, orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] });
  return NextResponse.json({ data: addresses });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return apiError(401, 'UNAUTHENTICATED', 'ابتدا وارد حساب شوید.');
  try {
    const input = addressSchema.parse(await request.json());
    const count = await prisma.address.count({ where: { userId: user.id } });
    const address = await prisma.address.create({ data: { ...input, userId: user.id, isDefault: count === 0 } });
    return NextResponse.json({ data: address }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) return apiError(422, 'VALIDATION_ERROR', 'اطلاعات آدرس معتبر نیست.', error.flatten());
    return apiError(500, 'ADDRESS_CREATE_FAILED', 'ثبت آدرس انجام نشد.');
  }
}
