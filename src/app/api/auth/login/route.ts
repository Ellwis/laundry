import bcrypt from 'bcryptjs';
import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { createSession } from '@/lib/server/auth';
import { apiError } from '@/lib/server/api-response';
import { loginSchema } from '@/lib/server/schemas';
import { prisma } from '@/lib/prisma';
import { getLoginRateLimitState, LOGIN_WINDOW_MS, MAX_LOGIN_ATTEMPTS } from '@/lib/server/login-rate-limit';

export async function POST(request: NextRequest) {
  try {
    const input = loginSchema.parse(await request.json());
    const now = new Date();
    const existingAttempts = await prisma.loginAttempt.findUnique({ where: { phone: input.phone } });
    const rateLimitState = getLoginRateLimitState(existingAttempts, now);

    if (rateLimitState.blocked) {
      return NextResponse.json(
        { error: { code: 'LOGIN_RATE_LIMITED', message: 'تعداد تلاش‌های ورود بیش از حد مجاز است. کمی بعد دوباره تلاش کنید.' } },
        { status: 429, headers: { 'Retry-After': String(rateLimitState.retryAfterSeconds) } },
      );
    }

    const windowExpired = rateLimitState.windowExpired;
    if (windowExpired && existingAttempts) {
      await prisma.loginAttempt.updateMany({
        where: {
          phone: input.phone,
          windowStartedAt: { lte: new Date(now.getTime() - LOGIN_WINDOW_MS) },
        },
        data: { attempts: 0, windowStartedAt: now, blockedUntil: null },
      });
    }

    const user = await prisma.user.findUnique({ where: { phone: input.phone } });
    const passwordMatches = user ? await bcrypt.compare(input.password, user.passwordHash) : false;
    if (!user || !user.isActive || !passwordMatches) {
      const attempt = await prisma.loginAttempt.upsert({
        where: { phone: input.phone },
        create: { phone: input.phone, attempts: 1, windowStartedAt: now },
        update: { attempts: { increment: 1 } },
      });

      if (attempt.attempts >= MAX_LOGIN_ATTEMPTS) {
        const blockedUntil = new Date(Date.now() + LOGIN_WINDOW_MS);
        await prisma.loginAttempt.update({ where: { phone: input.phone }, data: { blockedUntil } });
        return NextResponse.json(
          { error: { code: 'LOGIN_RATE_LIMITED', message: 'تعداد تلاش‌های ورود بیش از حد مجاز است. ۱۵ دقیقه بعد دوباره تلاش کنید.' } },
          { status: 429, headers: { 'Retry-After': String(Math.ceil(LOGIN_WINDOW_MS / 1000)) } },
        );
      }
      return apiError(401, 'INVALID_CREDENTIALS', 'شماره موبایل یا رمز عبور اشتباه است.');
    }

    await prisma.loginAttempt.deleteMany({ where: { phone: input.phone } });
    await createSession(user.id);
    return NextResponse.json({
      data: { id: user.id, firstName: user.firstName, lastName: user.lastName, phone: user.phone, role: user.role },
    });
  } catch (error) {
    if (error instanceof ZodError) return apiError(422, 'VALIDATION_ERROR', 'اطلاعات واردشده معتبر نیست.', error.flatten());
    return apiError(500, 'LOGIN_FAILED', 'ورود انجام نشد. دوباره تلاش کنید.');
  }
}
