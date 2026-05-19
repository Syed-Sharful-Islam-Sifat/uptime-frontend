import { useInfiniteQuery } from "@tanstack/react-query";
import { getPingsAction } from "@/app/actions/ping.actions";
import { queryKeys } from "@/lib/query-keys";

export const usePings = (monitorId: number) =>
  useInfiniteQuery({
    queryKey: queryKeys.pings.byMonitor(monitorId),
    queryFn: ({ pageParam }) =>
      getPingsAction(monitorId, { limit: 20, cursor: pageParam }),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
