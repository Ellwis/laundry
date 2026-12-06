export type PaymentMethod = 'ZARINPAL' | 'CARD_TO_CARD' | 'ONLINE' | 'SNAPP_PAY' | 'DIGI_PAY';

export type PaymentStatus =
  | 'PENDING'
  | 'AWAITING_RECEIPT'
  | 'AWAITING_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'FAILED'
  | 'CANCELLED';

export interface Payment {
  id: string;
  orderId: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  transactionReference: string | null;
  receiptUrl: string | null;
  payerName: string | null;
  reviewedById: string | null;
  reviewedAt: string | null;
  adminNote: string | null;
  providerReference: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPaymentReviewItem extends Payment {
  order: {
    id: string;
    orderNumber: string;
    templateTitle: string;
    customerName: string;
    customerPhone: string;
  };
}

export interface CardToCardInstructions {
  bankName: string;
  cardNumber: string;
  cardHolder: string;
}

export interface SubmitCardReceiptInput {
  transactionReference: string;
  payerName: string;
  receiptUrl?: string;
}

export interface ReviewPaymentInput {
  decision: 'APPROVE' | 'REJECT';
  adminNote?: string;
}
