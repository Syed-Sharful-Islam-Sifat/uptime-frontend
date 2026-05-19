import axios from "axios";
import type { ApiResponse, PaymentRequestWithUser } from "@/types/api";

const adminClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL + "/api/v1/admin",
  headers: { "Content-Type": "application/json" },
});

// Attach admin token to every request
adminClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const raw = localStorage.getItem("admin-token");
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as { state?: { adminToken?: string } };
        const token = parsed?.state?.adminToken;
        if (token) config.headers.Authorization = `Bearer ${token}`;
      } catch {
        // ignore
      }
    }
  }
  return config;
});

export const adminApi = {
  requestOtp: async (email: string): Promise<{ message: string }> => {
    const res = await adminClient.post<ApiResponse<{ message: string }>>("/auth/request-otp", { email });
    return res.data.result!;
  },

  verifyOtp: async (email: string, code: string): Promise<{ token: string }> => {
    const res = await adminClient.post<ApiResponse<{ token: string }>>("/auth/verify-otp", { email, code });
    return res.data.result!;
  },

  getPaymentRequests: async (): Promise<PaymentRequestWithUser[]> => {
    const res = await adminClient.get<ApiResponse<PaymentRequestWithUser[]>>("/payment-requests");
    return res.data.result ?? [];
  },

  approveRequest: async (requestId: number): Promise<{ message: string; paid_until: string }> => {
    const res = await adminClient.post<ApiResponse<{ message: string; paid_until: string }>>(
      `/payment-requests/${requestId}/approve`,
    );
    return res.data.result!;
  },

  rejectRequest: async (requestId: number): Promise<{ message: string }> => {
    const res = await adminClient.post<ApiResponse<{ message: string }>>(
      `/payment-requests/${requestId}/reject`,
    );
    return res.data.result!;
  },
};
