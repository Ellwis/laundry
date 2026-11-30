import { requestOtpSchema, verifyOtpSchema } from '@/lib/validators';
import type { RequestOtpInput, RequestOtpResponse, VerifyOtpInput, VerifyOtpResponse } from '@/types/auth';
import { mockStore } from './mock/mock-store';

export const authService = {
  async requestOtp(input: RequestOtpInput): Promise<RequestOtpResponse> {
    const parsed = requestOtpSchema.parse(input);
    return mockStore.requestOtp(parsed.phone);
  },

  async verifyOtp(input: VerifyOtpInput): Promise<VerifyOtpResponse> {
    const parsed = verifyOtpSchema.parse(input);
    return mockStore.verifyOtp(parsed.phone, parsed.code);
  },

  async logout(): Promise<void> {
    mockStore.logout();
  },

  async getCurrentUser() {
    return mockStore.getCurrentUser();
  },
};
