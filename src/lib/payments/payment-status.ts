export function canSubmitReceipt(status: string): boolean {
  return status === 'AWAITING_RECEIPT' || status === 'REJECTED';
}

export function canReviewCardPayment(method: string, status: string): boolean {
  return method === 'CARD_TO_CARD' && status === 'AWAITING_REVIEW';
}

export function isPaymentInProgress(status: string): boolean {
  return status === 'AWAITING_RECEIPT' || status === 'AWAITING_REVIEW' || status === 'PENDING';
}

export function validateReviewDecision(decision: 'APPROVE' | 'REJECT', adminNote: string): boolean {
  return decision !== 'REJECT' || adminNote.trim().length >= 5;
}
