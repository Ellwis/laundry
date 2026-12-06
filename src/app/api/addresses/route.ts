import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { z, ZodError } from 'zod';
import { getSessionUser } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { prisma } from '@/lib/prisma';

const addressSchema = z.object({
  title: z.string().trim().min(2).max(40),
  province: z.string().trim().min(2).max(50),
  city: z.string().trim().min(2).max(50),
  addressLine: z.string().trim().min(8).max(500),
  postalCode: z.string().trim().max(10).optional(),
  isDefault: z.boolean().optional(),
});

export async function GET() {
  const user = await getSessionUser();
  if (!user) return apiError(401, 'UNAUTHENTICATED', 'ابتدا وارد حساب شوید.');
  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
  });
  return NextResponse.json({ data: addresses });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) return apiError(401, 'UNAUTHENTICATED', 'ابتدا وارد حساب شوید.');
  try {
    const input = addressSchema.parse(await request.json());
    const { isDefault, ...addressInput } = input;
    const address = await prisma.$transaction(async (transaction) => {
      const count = await transaction.address.count({ where: { userId: user.id } });
      const shouldBeDefault = isDefault === true || count === 0;
      if (shouldBeDefault) {
        await transaction.address.updateMany({
          where: { userId: user.id, isDefault: true },
          data: { isDefault: false },
        });
      }
      return transaction.address.create({
        data: { ...addressInput, userId: user.id, isDefault: shouldBeDefault },
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    return NextResponse.json({ data: address }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) return apiError(422, 'VALIDATION_ERROR', 'اطلاعات آدرس معتبر نیست.', error.flatten());
    if ((error as { code?: string })?.code === 'P2034') {
      return apiError(409, 'ADDRESS_CONFLICT', 'درخواست هم‌زمانی برای آدرس ثبت شده است؛ دوباره تلاش کنید.');
    }
    return apiError(500, 'ADDRESS_CREATE_FAILED', 'ثبت آدرس انجام نشد.');
  }
}
