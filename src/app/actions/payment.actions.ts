"use server";

import { cookies } from "next/headers";
import { paymentRequestSchema, type PaymentRequestInput } from "@/lib/schemas/payment.schema";
import type { PaymentStatusResult, PaymentRequest } from "@/types/api";

async function getToken() {
  const store = await cookies();
  return store.get("auth_token")?.value;
}

export async function getPaymentStatusAction(): Promise<PaymentStatusResult | null> {
  const token = await getToken();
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
}

export async function submitPaymentRequestAction(
  data: PaymentRequestInput,
): Promise<{ success: boolean; request?: PaymentRequest; error?: string }> {
  const parsed = paymentRequestSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const token = await getToken();
  try {
    const res = await fetch(`${process.env.API_URL}/api/v1/payment/request`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(parsed.data),
    });
    const body = await res.json();
    if (!res.ok) {
      return { success: false, error: body.message ?? "Submission failed" };
    }
    return { success: true, request: body.result?.request };
  } catch {
    return { success: false, error: "Failed to connect to the server" };
  }
}
