import test from 'node:test';
import assert from 'node:assert/strict';
import { tomanToRial, getZarinpalUrls, isZarinpalVerifySuccess } from '../src/lib/payments/zarinpal';
import { canReviewCardPayment, canSubmitReceipt } from '../src/lib/payments/payment-status';

test('converts Toman to Rial without changing the stored amount', () => {
  assert.equal(tomanToRial(125_000), 1_250_000);
});

test('rejects invalid payment amounts', () => {
  assert.throws(() => tomanToRial(0), /amount/i);
  assert.throws(() => tomanToRial(-1), /amount/i);
  assert.throws(() => tomanToRial(1.5), /amount/i);
});

test('selects sandbox endpoints only when sandbox is enabled', () => {
  assert.equal(getZarinpalUrls(true).request, 'https://sandbox.zarinpal.com/pg/v4/payment/request.json');
  assert.equal(getZarinpalUrls(false).request, 'https://api.zarinpal.com/pg/v4/payment/request.json');
  assert.equal(getZarinpalUrls(false).startPay, 'https://www.zarinpal.com/pg/StartPay/');
});

test('accepts only successful and already-verified gateway codes', () => {
  assert.equal(isZarinpalVerifySuccess(100), true);
  assert.equal(isZarinpalVerifySuccess(101), true);
  assert.equal(isZarinpalVerifySuccess(0), false);
  assert.equal(isZarinpalVerifySuccess(200), false);
});

test('only editable card transfers accept a receipt', () => {
  assert.equal(canSubmitReceipt('AWAITING_RECEIPT'), true);
  assert.equal(canSubmitReceipt('REJECTED'), true);
  assert.equal(canSubmitReceipt('APPROVED'), false);
  assert.equal(canSubmitReceipt('AWAITING_REVIEW'), false);
});

test('only card transfers awaiting review can be manually reviewed', () => {
  assert.equal(canReviewCardPayment('CARD_TO_CARD', 'AWAITING_REVIEW'), true);
  assert.equal(canReviewCardPayment('ZARINPAL', 'AWAITING_REVIEW'), false);
  assert.equal(canReviewCardPayment('CARD_TO_CARD', 'APPROVED'), false);
});
