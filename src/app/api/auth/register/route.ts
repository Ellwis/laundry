import bcrypt from 'bcryptjs';
import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { createSession } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { registerSchema } from '@/lib/server/schemas';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const input = registerSchema.parse(await request.json());
    const existing = await prisma.user.findUnique({ where: { phone: input.phone }, select: { id: true } });
    if (existing) return apiError(409, 'PHONE_ALREADY_REGISTERED', 'این شماره موبایل قبلاً ثبت‌نام کرده است.');

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await prisma.user.create({
      data: { firstName: input.firstName, lastName: input.lastName, phone: input.phone, passwordHash },
      select: { id: true, firstName: true, lastName: true, phone: true, role: true },
    });
    await createSession(user.id);
    return NextResponse.json({ data: user }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) return apiError(422, 'VALIDATION_ERROR', 'اطلاعات واردشده معتبر نیست.', error.flatten());
    return apiError(500, 'REGISTER_FAILED', 'ثبت‌نام انجام نشد. دوباره تلاش کنید.');
  }
}
