import { mockStore } from './mock/mock-store';

export const catalogService = {
  getCatalog: async () => mockStore.getCatalog(),
};
