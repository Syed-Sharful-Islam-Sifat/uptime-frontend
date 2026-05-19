import { apiClient } from "./client";
import type { ApiResponse, PaymentStatusResult, PaymentRequest } from "@/types/api";
import type { PlansResult, PlanConfig } from "@/types/payment";
import type { PaymentRequestInput } from "@/lib/schemas/payment.schema";

const FALLBACK_PLANS: PlansResult["plans"] = {
  free: { name: "Free", price_bdt: 0, monitors: 3, check_interval_minutes: 5 },
  paid: { name: "Paid", price_bdt: 299, monitors: 50, check_interval_minutes: 1, duration_days: 30 },
};

// Re-export so consumers can import from one place
export type { PaymentStatusResult } from "@/types/api";

export const paymentApi = {
  submitRequest: async (data: PaymentRequestInput): Promise<{ request: PaymentRequest; message: string }> => {
    const res = await apiClient.post<ApiResponse<{ request: PaymentRequest; message: string }>>(
      "/payment/request",
      data,
    );
    return res.data.result!;
  },

  getStatus: async (): Promise<PaymentStatusResult> => {
    const res = await apiClient.get<ApiResponse<PaymentStatusResult>>("/payment/status");
    return res.data.result!;
  },
};

// Server-side versions — called from Server Components / Server Actions
export const paymentServerApi: {
  getStatus: (token?: string) => Promise<PaymentStatusResult | null>;
  getPlans: () => Promise<PlansResult["plans"]>;
} = {
  getStatus: async (token?: string): Promise<PaymentStatusResult | null> => {
    try {
      const res = await fetch(`${process.env.API_URL}/api/v1/payment/status`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return null;
      const body: { result: PaymentStatusResult | null } = await res.json();
      return body.result ?? null;
    } catch {
      return null;
    }
  },

  // No auth required — safe to call from any Server Component including public pages
  getPlans: async (): Promise<PlansResult["plans"]> => {
    try {
      const res = await fetch(`${process.env.API_URL}/api/v1/payment/plans`, {
        cache: "force-cache", // standard RequestInit — Next.js respects this in its Data Cache
      });
      if (!res.ok) return FALLBACK_PLANS;
      const body: { result: PlansResult | null } = await res.json();
      return body.result?.plans ?? FALLBACK_PLANS;
    } catch {
      return FALLBACK_PLANS;
    }
  },
};

export type { PlanConfig };
