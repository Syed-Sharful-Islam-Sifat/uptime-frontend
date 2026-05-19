import type { Monitor } from "@/types/monitor";
import { StatusBadge } from "./StatusBadge";
import { PingHistorySection } from "@/components/pings/PingHistorySection";

interface MonitorDetailPageProps {
  monitor: Monitor;
}

export function MonitorDetailPage({ monitor }: MonitorDetailPageProps) {
  return (
    <div>
      {/* Header */}
      <div className="mb-8 flex items-center gap-3">
        <StatusBadge status={monitor.status} />
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-foreground">{monitor.name}</h1>
          <p className="truncate font-mono text-sm text-muted-foreground" title={monitor.url}>
            {monitor.url}
          </p>
        </div>
      </div>

      <PingHistorySection monitorId={monitor.id} />
    </div>
  );
}
