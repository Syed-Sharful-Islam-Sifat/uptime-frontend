import { apiClient } from "./client";
import type { ApiResponse, TelegramStatus } from "@/types/api";

export const telegramApi = {
  getStatus: async (): Promise<TelegramStatus> => {
    const res = await apiClient.get<ApiResponse<TelegramStatus>>("/telegram/status");
    return res.data.result!;
  },

  getConnectUrl: async (): Promise<string> => {
    const res = await apiClient.get<ApiResponse<{ url: string }>>("/telegram/connect");
    return res.data.result!.url;
  },

  disconnect: async (): Promise<void> => {
    await apiClient.delete("/telegram/disconnect");
  },
};

export const telegramServerApi = {
  getStatus: async (token?: string): Promise<TelegramStatus | null> => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5_000);
      const res = await fetch(`${process.env.API_URL}/api/v1/telegram/status`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      const body: TelegramStatus = await res.json();
      return body ?? null;
    } catch {
      return null;
    }
  },
};
