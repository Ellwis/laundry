import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { z, ZodError } from 'zod';
import { getSessionUser } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { prisma } from '@/lib/prisma';

const addressUpdateSchema = z.object({
  title: z.string().trim().min(2).max(40).optional(),
  province: z.string().trim().min(2).max(50).optional(),
  city: z.string().trim().min(2).max(50).optional(),
  addressLine: z.string().trim().min(8).max(500).optional(),
  postalCode: z.string().trim().max(10).nullable().optional(),
  isDefault: z.boolean().optional(),
}).refine((value) => Object.keys(value).length > 0, 'حداقل یک فیلد برای ویرایش ارسال کنید.');

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: RouteContext) {
  const user = await getSessionUser();
  if (!user) return apiError(401, 'UNAUTHENTICATED', 'ابتدا وارد حساب شوید.');

  try {
    const { id } = await context.params;
    const input = addressUpdateSchema.parse(await request.json());
    const address = await prisma.$transaction(async (transaction) => {
      const ownedAddress = await transaction.address.findFirst({ where: { id, userId: user.id }, select: { id: true } });
      if (!ownedAddress) return null;
      if (input.isDefault) {
        await transaction.address.updateMany({
          where: { userId: user.id, isDefault: true },
          data: { isDefault: false },
        });
      }
      return transaction.address.update({ where: { id }, data: input });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    if (!address) return apiError(404, 'ADDRESS_NOT_FOUND', 'آدرس پیدا نشد.');
    return NextResponse.json({ data: address });
  } catch (error) {
    if (error instanceof ZodError) return apiError(422, 'VALIDATION_ERROR', 'اطلاعات آدرس معتبر نیست.', error.flatten());
    if ((error as { code?: string })?.code === 'P2034') return apiError(409, 'ADDRESS_CONFLICT', 'درخواست هم‌زمانی برای آدرس ثبت شده است؛ دوباره تلاش کنید.');
    return apiError(500, 'ADDRESS_UPDATE_FAILED', 'ویرایش آدرس انجام نشد.');
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const user = await getSessionUser();
  if (!user) return apiError(401, 'UNAUTHENTICATED', 'ابتدا وارد حساب شوید.');

  try {
    const { id } = await context.params;
    const result = await prisma.$transaction(async (transaction) => {
      const address = await transaction.address.findFirst({
        where: { id, userId: user.id },
        include: { _count: { select: { orders: true } } },
      });
      if (!address) return 'NOT_FOUND' as const;
      if (address._count.orders > 0) return 'IN_USE' as const;

      await transaction.address.delete({ where: { id } });
      if (address.isDefault) {
        const nextDefault = await transaction.address.findFirst({
          where: { userId: user.id },
          orderBy: { createdAt: 'desc' },
          select: { id: true },
        });
        if (nextDefault) {
          await transaction.address.update({ where: { id: nextDefault.id }, data: { isDefault: true } });
        }
      }
      return 'DELETED' as const;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    if (result === 'NOT_FOUND') return apiError(404, 'ADDRESS_NOT_FOUND', 'آدرس پیدا نشد.');
    if (result === 'IN_USE') return apiError(409, 'ADDRESS_IN_USE', 'این آدرس در سوابق سفارش استفاده شده و قابل حذف نیست.');
    return NextResponse.json({ success: true });
  } catch (error) {
    if ((error as { code?: string })?.code === 'P2034') return apiError(409, 'ADDRESS_CONFLICT', 'درخواست هم‌زمانی برای آدرس ثبت شده است؛ دوباره تلاش کنید.');
    return apiError(500, 'ADDRESS_DELETE_FAILED', 'حذف آدرس انجام نشد.');
  }
}
