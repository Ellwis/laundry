import assert from 'node:assert/strict';
import test from 'node:test';
import { getPostLoginPath, getAccountHomePath } from '../src/lib/auth/navigation';

test('regular customers always land in the customer dashboard', () => {
  assert.equal(getAccountHomePath('CUSTOMER'), '/dashboard');
  assert.equal(getPostLoginPath('CUSTOMER', '/admin'), '/dashboard');
  assert.equal(getPostLoginPath('CUSTOMER', '/admin/orders'), '/dashboard');
});

test('administrators land in the admin panel by default', () => {
  assert.equal(getAccountHomePath('ADMIN'), '/admin');
  assert.equal(getPostLoginPath('ADMIN', '/dashboard'), '/admin');
});

test('valid same-role internal destinations are preserved', () => {
  assert.equal(getPostLoginPath('CUSTOMER', '/dashboard/orders'), '/dashboard/orders');
  assert.equal(getPostLoginPath('ADMIN', '/admin/orders'), '/admin/orders');
});

test('external and malformed destinations fall back to the role home', () => {
  assert.equal(getPostLoginPath('CUSTOMER', 'https://evil.example'), '/dashboard');
  assert.equal(getPostLoginPath('CUSTOMER', '//evil.example'), '/dashboard');
  assert.equal(getPostLoginPath('ADMIN', '/dashboard/orders'), '/admin');
  assert.equal(getPostLoginPath('CUSTOMER', '/adminish'), '/adminish');
});
