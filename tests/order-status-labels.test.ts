import assert from 'node:assert/strict';
import test from 'node:test';
import { getOrderStatusLabel } from '../src/lib/order-status-labels';

test('returns Persian labels for every laundry order status', () => {
  assert.deepEqual(
    ['PENDING', 'CONFIRMED', 'PICKED_UP', 'PROCESSING', 'READY_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'].map(getOrderStatusLabel),
    ['ثبت شده', 'تأیید شده', 'تحویل گرفته شده', 'در حال شست‌وشو', 'آماده تحویل', 'تحویل شده', 'لغو شده'],
  );
});

test('does not expose raw English status codes for unknown values', () => {
  assert.equal(getOrderStatusLabel('UNKNOWN_STATUS'), 'وضعیت نامشخص');
});
