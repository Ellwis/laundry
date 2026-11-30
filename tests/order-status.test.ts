import test from 'node:test';
import assert from 'node:assert/strict';
import { canTransitionOrderStatus } from '../src/lib/order-status';

test('allows the next expected step in the laundry workflow', () => {
  assert.equal(canTransitionOrderStatus('PENDING', 'CONFIRMED'), true);
  assert.equal(canTransitionOrderStatus('PROCESSING', 'READY_FOR_DELIVERY'), true);
});

test('rejects skipping operational steps and changing a delivered order', () => {
  assert.equal(canTransitionOrderStatus('PENDING', 'DELIVERED'), false);
  assert.equal(canTransitionOrderStatus('DELIVERED', 'CANCELLED'), false);
});
