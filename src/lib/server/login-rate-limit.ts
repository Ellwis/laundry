export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
export const MAX_LOGIN_ATTEMPTS = 5;

export type LoginAttemptRecord = {
  attempts: number;
  windowStartedAt: Date;
  blockedUntil: Date | null;
};

export function getLoginRateLimitState(record: LoginAttemptRecord | null, now: Date) {
  if (record?.blockedUntil && record.blockedUntil > now) {
    return {
      blocked: true,
      windowExpired: false,
      retryAfterSeconds: Math.max(1, Math.ceil((record.blockedUntil.getTime() - now.getTime()) / 1000)),
    };
  }

  return {
    blocked: false,
    windowExpired: !record || now.getTime() - record.windowStartedAt.getTime() >= LOGIN_WINDOW_MS,
    retryAfterSeconds: 0,
  };
}
