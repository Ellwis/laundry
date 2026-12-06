import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { getSessionUser } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { prisma } from '@/lib/prisma';
import { serviceSchema } from '@/lib/server/schemas';
import { canHardDeleteService } from '@/lib/admin-service-policy';

async function requireAdmin() {
  const user = await getSessionUser();
  return user?.role === 'ADMIN';
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!await requireAdmin()) return apiError(403, 'FORBIDDEN', 'دسترسی مدیر سیستم لازم است.');
  try {
    const { id } = await context.params;
    const input = serviceSchema.parse(await request.json());
    const result = await prisma.service.updateMany({ where: { id }, data: input });
    if (!result.count) return apiError(404, 'SERVICE_NOT_FOUND', 'خدمت پیدا نشد.');
    const service = await prisma.service.findUnique({ where: { id } });
    return NextResponse.json({ data: service });
  } catch (error) {
    if (error instanceof ZodError) return apiError(422, 'VALIDATION_ERROR', 'اطلاعات خدمت معتبر نیست.', error.flatten());
    return apiError(500, 'SERVICE_UPDATE_FAILED', 'ویرایش خدمت انجام نشد.');
  }
}

export async function DELETE(_request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!await requireAdmin()) return apiError(403, 'FORBIDDEN', 'دسترسی مدیر سیستم لازم است.');
  const { id } = await context.params;

  try {
    const result = await prisma.$transaction(async (transaction) => {
      const service = await transaction.service.findUnique({
        where: { id },
        select: { id: true, _count: { select: { orderItems: true } } },
      });
      if (!service) return 'NOT_FOUND' as const;
      if (!canHardDeleteService(service._count.orderItems)) return 'IN_USE' as const;
      await transaction.service.delete({ where: { id } });
      return 'DELETED' as const;
    });

    if (result === 'NOT_FOUND') return apiError(404, 'SERVICE_NOT_FOUND', 'خدمت پیدا نشد.');
    if (result === 'IN_USE') return apiError(409, 'SERVICE_IN_USE', 'این خدمت در سفارش‌های قبلی استفاده شده است؛ برای حفظ سوابق، آن را غیرفعال کنید.');
    return NextResponse.json({ data: { id, deleted: true } });
  } catch (error) {
    if (['P2003', 'P2034'].includes((error as { code?: string })?.code ?? '')) {
      return apiError(409, 'SERVICE_IN_USE', 'این خدمت هم‌زمان در سفارشی استفاده شده و قابل حذف نیست.');
    }
    return apiError(500, 'SERVICE_DELETE_FAILED', 'حذف خدمت انجام نشد.');
  }
}
