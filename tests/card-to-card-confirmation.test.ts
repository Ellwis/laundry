import assert from 'node:assert/strict';
import test from 'node:test';
import { submitCardReceiptSchema } from '../src/lib/validators';

test('card-to-card confirmation requires no receipt, payer name, or tracking number', () => {
  assert.deepEqual(submitCardReceiptSchema.parse({}), {});
});

test('card-to-card confirmation does not accept uploaded receipt details', () => {
  assert.deepEqual(submitCardReceiptSchema.parse({ receiptUrl: 'https://example.com/receipt.png' }), {});
});
