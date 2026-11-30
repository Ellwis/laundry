import { submitCardReceiptSchema } from '@/lib/validators';
import type { SubmitCardReceiptInput } from '@/types/payment';
import { mockStore } from './mock/mock-store';

export const paymentService = {
  getCardToCardInstructions: async () => mockStore.getCardToCardInstructions(),

  async submitCardToCardReceipt(paymentId: string, input: SubmitCardReceiptInput) {
    const parsed = submitCardReceiptSchema.parse(input);
    return mockStore.submitCardReceipt(paymentId, parsed);
  },
};
