"use client";

import dynamic from "next/dynamic";
import { usePings } from "@/lib/hooks/usePings";
import { UptimeStat } from "./UptimeStat";
import { StatusDot } from "@/components/monitors/StatusDot";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

const LatencyChart = dynamic(() => import("./LatencyChart").then((m) => m.LatencyChart), {
  ssr: false,
  loading: () => <Skeleton className="h-[200px] w-full rounded-lg" />,
});

interface PingHistorySectionProps {
  monitorId: number;
}

function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return date.toLocaleDateString();
}

export function PingHistorySection({ monitorId }: PingHistorySectionProps) {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    usePings(monitorId);

  const allPings = data?.pages.flatMap((p) => p.pings) ?? [];
  const uptime = data?.pages[0]?.uptime ?? 0;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-[200px] w-full rounded-lg" />
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <UptimeStat uptime={uptime} />
      <LatencyChart pings={allPings} />

      <div>
        <h2 className="mb-3 text-lg font-semibold text-foreground">Ping History</h2>
        {allPings.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No pings recorded yet. Check back in a few minutes.
          </p>
        ) : (
          <>
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-muted-foreground">
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                    <th className="px-4 py-3 text-left font-medium">Code</th>
                    <th className="px-4 py-3 text-left font-medium">Latency</th>
                    <th className="px-4 py-3 text-left font-medium">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {allPings.map((ping) => (
                    <tr key={ping.id} className="bg-card">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <StatusDot status={ping.status} />
                          <span className="capitalize text-foreground">{ping.status}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-foreground">
                        {ping.response_code ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-foreground">
                        {ping.latency != null ? `${ping.latency}ms` : "—"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {formatRelativeTime(ping.checked_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {hasNextPage && (
              <div className="mt-4 flex justify-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage ? "Loading…" : "Load more"}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
