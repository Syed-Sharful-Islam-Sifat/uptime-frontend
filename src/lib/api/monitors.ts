import type { ApiResponse, Monitor } from "@/types/api";

// Server-side fetches (called from Server Components and Server Actions)
export const monitorsApi = {
  getAll: async (token?: string): Promise<Monitor[]> => {
    try {
      const res = await fetch(`${process.env.API_URL}/api/v1/monitors`, {
        headers: { Authorization: `Bearer ${token}` },
        next: { tags: ["monitors"] },
      });
      if (!res.ok) return [];
      const body: ApiResponse<Monitor[]> = await res.json();
      return body.result ?? [];
    } catch {
      return [];
    }
  },

  getById: async (id: string, token?: string): Promise<Monitor | null> => {
    try {
      const res = await fetch(`${process.env.API_URL}/api/v1/monitors/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return null;
      const body: ApiResponse<Monitor> = await res.json();
      return body.result ?? null;
    } catch {
      return null;
    }
  },
};
