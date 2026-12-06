import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { getSessionUser } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { prisma } from '@/lib/prisma';
import { serviceSchema } from '@/lib/server/schemas';

async function requireAdmin() {
  const user = await getSessionUser();
  return user?.role === 'ADMIN' ? user : null;
}

export async function GET() {
  if (!await requireAdmin()) return apiError(403, 'FORBIDDEN', 'دسترسی مدیر سیستم لازم است.');
  const services = await prisma.service.findMany({ orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }], include: { _count: { select: { orderItems: true } } } });
  return NextResponse.json({ data: services });
}

export async function POST(request: NextRequest) {
  if (!await requireAdmin()) return apiError(403, 'FORBIDDEN', 'دسترسی مدیر سیستم لازم است.');
  try {
    const input = serviceSchema.parse(await request.json());
    const service = await prisma.service.create({ data: { ...input, slug: `service-${randomUUID()}` } });
    return NextResponse.json({ data: service }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) return apiError(422, 'VALIDATION_ERROR', 'اطلاعات خدمت معتبر نیست.', error.flatten());
    return apiError(500, 'SERVICE_CREATE_FAILED', 'ثبت خدمت انجام نشد.');
  }
}
