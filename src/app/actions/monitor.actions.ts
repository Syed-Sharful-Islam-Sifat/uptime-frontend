"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { createMonitorSchema } from "@/lib/schemas/monitor.schema";
import type { Monitor } from "@/types/monitor";
import type { ApiResponse } from "@/types/api";

export async function createMonitorAction(formData: {
  name: string;
  url: string;
  telegram_chat_id?: string;
}): Promise<{ success: boolean; error?: string; monitor?: Monitor; planLimitReached?: boolean }> {
  const parsed = createMonitorSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  const payload: Record<string, unknown> = {
    name: parsed.data.name,
    url: parsed.data.url,
  };
  if (parsed.data.telegram_chat_id) {
    payload.telegram_chat_id = parsed.data.telegram_chat_id;
  }

  try {
    const res = await fetch(`${process.env.API_URL}/api/v1/monitors`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const body: ApiResponse<Monitor> = await res.json();

    if (!res.ok) {
      if (res.status === 403) {
        return { success: false, planLimitReached: true, error: body.message };
      }
      return { success: false, error: body.message };
    }

    revalidatePath("/dashboard");
    return { success: true, monitor: body.result ?? undefined };
  } catch {
    return { success: false, error: "Failed to connect to the server" };
  }
}

export async function deleteMonitorAction(
  id: number,
): Promise<{ success: boolean; error?: string }> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  try {
    const res = await fetch(`${process.env.API_URL}/api/v1/monitors/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      const body = await res.json();
      return { success: false, error: body.message };
    }

    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to connect to the server" };
  }
}
