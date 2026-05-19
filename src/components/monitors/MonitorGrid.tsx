"use client";

import { useOptimistic, useTransition } from "react";
import { deleteMonitorAction } from "@/app/actions/monitor.actions";
import { MonitorCard } from "./MonitorCard";
import type { Monitor } from "@/types/monitor";

interface MonitorGridProps {
  monitors: Monitor[];
}

export function MonitorGrid({ monitors }: MonitorGridProps) {
  const [optimisticMonitors, removeOptimistic] = useOptimistic(
    monitors,
    (current: Monitor[], id: number) => current.filter((m) => m.id !== id),
  );
  const [, startTransition] = useTransition();

  const handleDelete = (id: number) => {
    startTransition(async () => {
      removeOptimistic(id);
      await deleteMonitorAction(id);
    });
  };

  if (optimisticMonitors.length === 0) {
    return (
      <div className="col-span-full py-20 text-center">
        <p className="text-muted-foreground">
          No monitors yet. Add one to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {optimisticMonitors.map((monitor) => (
        <MonitorCard key={monitor.id} monitor={monitor} onDelete={handleDelete} />
      ))}
    </div>
  );
}
