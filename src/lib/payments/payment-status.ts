export function canSubmitReceipt(status: string): boolean {
  return status === 'AWAITING_RECEIPT' || status === 'REJECTED';
}
export function canReviewCardPayment(method: string, status: string): boolean {
  return method === 'CARD_TO_CARD' && status === 'AWAITING_REVIEW';
}
