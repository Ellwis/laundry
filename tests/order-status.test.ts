import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canTransitionOrderStatus,
  isLaundryOrderStatus,
} from '../src/lib/order-status';

test('recognizes only supported laundry order statuses', () => {
  assert.equal(isLaundryOrderStatus('PENDING'), true);
  assert.equal(isLaundryOrderStatus('READY_FOR_DELIVERY'), true);
  assert.equal(isLaundryOrderStatus('UNKNOWN'), false);
  assert.equal(isLaundryOrderStatus('IN_PROGRESS'), false);
});

test('allows the next expected step in the laundry workflow', () => {
  assert.equal(canTransitionOrderStatus('PENDING', 'CONFIRMED'), true);
  assert.equal(canTransitionOrderStatus('PROCESSING', 'READY_FOR_DELIVERY'), true);
});

test('rejects skipping operational steps and changing a delivered order', () => {
  assert.equal(canTransitionOrderStatus('PENDING', 'DELIVERED'), false);
  assert.equal(canTransitionOrderStatus('DELIVERED', 'CANCELLED'), false);
});
