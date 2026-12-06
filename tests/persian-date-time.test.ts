import test from 'node:test';
import assert from 'node:assert/strict';
import { toIsoDateTime } from '../src/lib/persian-date-time';

test('converts a selected Persian calendar value to an ISO timestamp', () => {
  const selectedDate = new Date('2026-12-06T14:30:00.000Z');

  assert.equal(
    toIsoDateTime({ toDate: () => selectedDate }),
    '2026-12-06T14:30:00.000Z',
  );
});

test('returns an empty string when no date is selected', () => {
  assert.equal(toIsoDateTime(null), '');
});
