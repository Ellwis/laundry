import { NextRequest, NextResponse } from 'next/server';
import { z, ZodError } from 'zod';
import { getSessionUser } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { prisma } from '@/lib/prisma';
import { canHardDeleteService } from '@/lib/admin-service-policy';

const serviceSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(1000).default(''),
  category: z.enum(['LAUNDRY', 'DRY_CLEANING', 'IRONING', 'STAIN_REMOVAL', 'TAILORING', 'DYEING', 'HOME_TEXTILE']),
  basePrice: z.number().int().min(0).max(1_000_000_000),
  unit: z.string().trim().min(1).max(30).default('عدد'),
  image: z.string().trim().max(500).nullable().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(10000).default(0),
});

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
  const service = await prisma.service.findUnique({ where: { id }, select: { id: true, _count: { select: { orderItems: true } } } });
  if (!service) return apiError(404, 'SERVICE_NOT_FOUND', 'خدمت پیدا نشد.');
  if (!canHardDeleteService(service._count.orderItems)) return apiError(409, 'SERVICE_IN_USE', 'این خدمت در سفارش‌های قبلی استفاده شده است؛ برای حفظ سوابق، آن را غیرفعال کنید.');
  await prisma.service.delete({ where: { id } });
  return NextResponse.json({ data: { id, deleted: true } });
}
