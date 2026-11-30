import { reviewPaymentSchema, updateOrderStatusSchema } from '@/lib/validators';
import type { ReviewPaymentInput } from '@/types/payment';
import type { UpdateOrderStatusInput } from '@/types/order';
import { mockStore } from './mock/mock-store';

export const adminService = {
  async getDashboardSummary() {
    return mockStore.getAdminDashboardSummary();
  },

  async listOrders() {
    return mockStore.getAdminOrders();
  },

  async getOrder(id: string) {
    return mockStore.getAdminOrder(id);
  },

  async updateOrderStatus(orderId: string, input: UpdateOrderStatusInput) {
    const parsed = updateOrderStatusSchema.parse(input);
    return mockStore.updateOrderStatus(orderId, parsed);
  },

  async getPaymentsForReview() {
    return mockStore.getAdminPayments();
  },

  async reviewPayment(paymentId: string, input: ReviewPaymentInput) {
    const parsed = reviewPaymentSchema.parse(input);
    return mockStore.reviewPayment(paymentId, parsed);
  },

  async getUsers() {
    return mockStore.getAdminUsers();
  },

  async getReports() {
    return mockStore.getAdminReports();
  },
};
