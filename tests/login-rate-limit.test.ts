import test from 'node:test';
import assert from 'node:assert/strict';
import { getLoginRateLimitState, LOGIN_WINDOW_MS } from '../src/lib/server/login-rate-limit';

test('allows login attempts when no rate-limit record exists', () => {
  assert.deepEqual(getLoginRateLimitState(null, new Date('2026-12-06T10:00:00Z')), {
    blocked: false,
    windowExpired: true,
    retryAfterSeconds: 0,
  });
});

test('blocks requests while the lockout period is active', () => {
  const now = new Date('2026-12-06T10:00:00Z');
  const state = getLoginRateLimitState({
    attempts: 5,
    windowStartedAt: new Date(now.getTime() - 60_000),
    blockedUntil: new Date(now.getTime() + 30_000),
  }, now);
  assert.equal(state.blocked, true);
  assert.equal(state.retryAfterSeconds, 30);
});

test('starts a new window after the previous window expires', () => {
  const now = new Date('2026-12-06T10:20:00Z');
  const state = getLoginRateLimitState({
    attempts: 5,
    windowStartedAt: new Date(now.getTime() - LOGIN_WINDOW_MS),
    blockedUntil: null,
  }, now);
  assert.equal(state.blocked, false);
  assert.equal(state.windowExpired, true);
});
