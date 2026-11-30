import { updateProfileSchema } from '@/lib/validators';
import type { UpdateProfileInput } from '@/types/user';
import { mockStore } from './mock/mock-store';

export const userService = {
  async getDashboardSummary() {
    return mockStore.getUserDashboardSummary();
  },

  async getOrders() {
    return mockStore.getCurrentUserOrders();
  },

  async getOrder(id: string) {
    return mockStore.getCurrentUserOrder(id);
  },

  async getProfile() {
    return mockStore.getCurrentUserProfile();
  },

  async updateProfile(input: UpdateProfileInput) {
    const parsed = updateProfileSchema.parse(input);
    return mockStore.updateCurrentUserProfile(parsed);
  },
};
