import { NextResponse } from 'next/server';
import { destroySession } from '@/lib/server/auth';

export async function POST() {
  await destroySession();

  const appUrl = process.env.APP_URL || 'http://localhost:3000';

  return NextResponse.redirect(new URL('/', appUrl), {
    status: 303,
  });
}
