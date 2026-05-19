"use server";

import { cookies } from "next/headers";
import type { PingHistoryResponse } from "@/types/api";

export async function getPingsAction(
  monitorId: number,
  params: { limit?: number; cursor?: number },
): Promise<PingHistoryResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  const searchParams = new URLSearchParams();
  if (params.limit != null) searchParams.set("limit", String(params.limit));
  if (params.cursor != null) searchParams.set("cursor", String(params.cursor));

  const url = `${process.env.API_URL}/api/v1/monitors/${monitorId}/pings?${searchParams}`;

  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return { pings: [], uptime: 0, nextCursor: null };
    const body: { result: PingHistoryResponse | null } = await res.json();
    return body.result ?? { pings: [], uptime: 0, nextCursor: null };
  } catch {
    return { pings: [], uptime: 0, nextCursor: null };
  }
}
