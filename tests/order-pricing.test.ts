import test from 'node:test';
import assert from 'node:assert/strict';
import { buildOrderItems, calculateOrderTotals } from '../src/lib/order-pricing';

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

test('keeps fixed-price items and quote items in the same order', () => {
  const result = buildOrderItems(
    [{ serviceId: 'shirt', quantity: 3 }, { serviceId: 'stain', quantity: 1 }],
    [{ id: 'shirt', basePrice: 120_000 }, { id: 'stain', basePrice: 0 }],
  );
  assert.equal(result.subtotal, 360_000);
  assert.equal(result.hasQuoteItems, true);
  assert.deepEqual(result.items, [
    { serviceId: 'shirt', quantity: 3, unitPrice: 120_000, total: 360_000, requiresQuote: false },
    { serviceId: 'stain', quantity: 1, unitPrice: 0, total: 0, requiresQuote: true },
  ]);
});

test('does not count quote-only items in the payable subtotal', () => {
  const result = buildOrderItems([{ serviceId: 'stain', quantity: 2 }], [{ id: 'stain', basePrice: 0 }]);
  assert.equal(result.subtotal, 0);
  assert.equal(result.hasQuoteItems, true);
});

test('rejects invalid service prices and quantities', () => {
  assert.throws(() => buildOrderItems([{ serviceId: 'shirt', quantity: 1 }], [{ id: 'shirt', basePrice: -1 }]), /price/i);
  assert.throws(() => buildOrderItems([{ serviceId: 'shirt', quantity: 0 }], [{ id: 'shirt', basePrice: 100 }]), /quantity/i);
});
