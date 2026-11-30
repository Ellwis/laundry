import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateOrderTotals } from '../src/lib/order-pricing';

test('does not invent a delivery fee before the business confirms it', () => {
  assert.deepEqual(calculateOrderTotals(1_000_000), { subtotal: 1_000_000, deliveryFee: 0, total: 1_000_000 });
});

test('supports a configured delivery fee', () => {
  assert.deepEqual(calculateOrderTotals(1_000_000, 80_000), { subtotal: 1_000_000, deliveryFee: 80_000, total: 1_080_000 });
});

test('rejects negative totals inputs', () => {
  assert.throws(() => calculateOrderTotals(-1), /subtotal/i);
  assert.throws(() => calculateOrderTotals(100, -1), /delivery fee/i);
});
