"use server";

import { cookies } from "next/headers";
import type { TelegramStatus } from "@/types/api";

async function getToken() {
  const store = await cookies();
  return store.get("auth_token")?.value;
}

export async function getTelegramStatusAction(): Promise<TelegramStatus | null> {
  const token = await getToken();
  try {
    const res = await fetch(`${process.env.API_URL}/api/v1/telegram/status`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const body: TelegramStatus = await res.json();
    return body ?? null;
  } catch {
    return null;
  }
}

export async function getTelegramConnectUrlAction(): Promise<string | null> {
  const token = await getToken();
  try {
    const res = await fetch(`${process.env.API_URL}/api/v1/telegram/connect`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const body: { url: string } = await res.json();
    return body.url ?? null;
  } catch {
    return null;
  }
}

export async function disconnectTelegramAction(): Promise<{ success: boolean; error?: string }> {
  const token = await getToken();
  try {
    const res = await fetch(`${process.env.API_URL}/api/v1/telegram/disconnect`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({ message: "Failed to disconnect" }));
      return { success: false, error: body.message };
    }
    return { success: true };
  } catch {
    return { success: false, error: "Failed to connect to the server" };
  }
}
