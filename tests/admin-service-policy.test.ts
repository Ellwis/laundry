import test from 'node:test';
import assert from 'node:assert/strict';
import { canHardDeleteService } from '../src/lib/admin-service-policy';

test('allows deleting a service that has never been ordered', () => {
  assert.equal(canHardDeleteService(0), true);
});

test('prevents deleting a service referenced by order history', () => {
  assert.equal(canHardDeleteService(1), false);
  assert.equal(canHardDeleteService(12), false);
});

test('rejects invalid order item counts for hard deletion', () => {
  assert.equal(canHardDeleteService(-1), false);
  assert.equal(canHardDeleteService(1.5), false);
});
