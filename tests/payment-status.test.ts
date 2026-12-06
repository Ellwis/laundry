import test from 'node:test';
import assert from 'node:assert/strict';
import { canSubmitReceipt, canReviewCardPayment, isPaymentInProgress, validateReviewDecision } from '../src/lib/payments/payment-status';

test('blocks creating another payment while any active card or gateway payment exists', () => {
  assert.equal(isPaymentInProgress('AWAITING_RECEIPT'), true);
  assert.equal(isPaymentInProgress('AWAITING_REVIEW'), true);
  assert.equal(isPaymentInProgress('PENDING'), true);
  assert.equal(isPaymentInProgress('REJECTED'), false);
  assert.equal(isPaymentInProgress('FAILED'), false);
  assert.equal(isPaymentInProgress('CANCELLED'), false);
});

test('requires a clear reason when an administrator rejects a receipt', () => {
  assert.equal(validateReviewDecision('REJECT', ''), false);
  assert.equal(validateReviewDecision('REJECT', '  '), false);
  assert.equal(validateReviewDecision('REJECT', 'شماره پیگیری معتبر نیست'), true);
  assert.equal(validateReviewDecision('APPROVE', ''), true);
});

test('keeps receipt submission and review rules unchanged', () => {
  assert.equal(canSubmitReceipt('AWAITING_RECEIPT'), true);
  assert.equal(canSubmitReceipt('REJECTED'), true);
  assert.equal(canReviewCardPayment('CARD_TO_CARD', 'AWAITING_REVIEW'), true);
  assert.equal(canReviewCardPayment('ZARINPAL', 'AWAITING_REVIEW'), false);
});
