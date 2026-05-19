import { apiClient } from "./client";
import type { ApiResponse, PingHistoryResponse } from "@/types/api";

export const pingsApi = {
  getByMonitorId: async (
    monitorId: number,
    params: { limit?: number; cursor?: number },
  ): Promise<PingHistoryResponse> => {
    const res = await apiClient.get<ApiResponse<PingHistoryResponse>>(
      `/monitors/${monitorId}/pings`,
      { params },
    );
    return res.data.result!;
  },
};
