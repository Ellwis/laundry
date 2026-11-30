export function calculateOrderTotals(subtotal: number, deliveryFee = 0) {
  if (!Number.isSafeInteger(subtotal) || subtotal < 0) {
    throw new Error('Invalid subtotal: expected a non-negative safe integer.');
  }
  if (!Number.isSafeInteger(deliveryFee) || deliveryFee < 0) {
    throw new Error('Invalid delivery fee: expected a non-negative safe integer.');
  }
  return { subtotal, deliveryFee, total: subtotal + deliveryFee };
}
