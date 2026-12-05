import { createHash, randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';

const COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? 'adrina_laundry_session';
const LEGACY_COOKIE_NAME = 'loven_laundry_session';
const SESSION_DAYS = Number(process.env.AUTH_SESSION_DAYS ?? 30);

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export async function createSession(userId: string) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await prisma.session.create({ data: { tokenHash: hashToken(token), userId, expiresAt } });
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { select: { id: true, firstName: true, lastName: true, phone: true, email: true, role: true, isActive: true } } },
  });

  if (!session || !session.user.isActive || session.expiresAt <= new Date()) {
    if (session) await prisma.session.delete({ where: { id: session.id } });
    return null;
  }
  return session.user;
}

export async function destroySession() {
  const cookieStore = await cookies();
  const tokens = [cookieStore.get(COOKIE_NAME)?.value, cookieStore.get(LEGACY_COOKIE_NAME)?.value]
    .filter((value): value is string => Boolean(value));
  if (tokens.length) {
    await prisma.session.deleteMany({ where: { tokenHash: { in: tokens.map(hashToken) } } });
  }
  cookieStore.delete(COOKIE_NAME);
  cookieStore.delete(LEGACY_COOKIE_NAME);
}
