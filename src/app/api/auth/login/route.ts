import bcrypt from 'bcryptjs';
import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { createSession } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { loginSchema } from '@/lib/server/schemas';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const input = loginSchema.parse(await request.json());
    const user = await prisma.user.findUnique({ where: { phone: input.phone } });
    if (!user || !user.isActive || !(await bcrypt.compare(input.password, user.passwordHash))) {
      return apiError(401, 'INVALID_CREDENTIALS', 'شماره موبایل یا رمز عبور اشتباه است.');
    }
    await createSession(user.id);
    return NextResponse.json({ data: { id: user.id, firstName: user.firstName, lastName: user.lastName, phone: user.phone, role: user.role } });
  } catch (error) {
    if (error instanceof ZodError) return apiError(422, 'VALIDATION_ERROR', 'اطلاعات واردشده معتبر نیست.', error.flatten());
    return apiError(500, 'LOGIN_FAILED', 'ورود انجام نشد. دوباره تلاش کنید.');
  }
}
