import type { CreateOrderInput } from '@/types/order';
import { createOrderSchema } from '@/lib/validators';
import { mockStore } from './mock/mock-store';

export const orderService = {
  async createOrder(input: CreateOrderInput) {
    const parsed = createOrderSchema.parse(input);
    return mockStore.createOrder(parsed);
  },
};
