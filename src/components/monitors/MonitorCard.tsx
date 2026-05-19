"use client";

import { useRouter } from "next/navigation";
import { MoreHorizontal, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { getStatus } from "@/lib/status";
import type { Monitor } from "@/types/monitor";
import { StatusDot } from "./StatusDot";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

interface MonitorCardProps {
  monitor: Monitor;
  onDelete: (id: number) => void;
}

export function MonitorCard({ monitor, onDelete }: MonitorCardProps) {
  const router = useRouter();
  const config = getStatus(monitor.status);

  return (
    <div
      className={cn(
        "group relative rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-md cursor-pointer",
      )}
      onClick={() => router.push(`/dashboard/monitors/${monitor.id}`)}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <StatusDot status={monitor.status} />
          <span className="font-semibold truncate max-w-[160px] text-card-foreground">
            {monitor.name}
          </span>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Options</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
            <DropdownMenuItem
              onClick={() => router.push(`/dashboard/monitors/${monitor.id}`)}
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              View details
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => onDelete(monitor.id)}
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* URL */}
      <p
        className="mt-1 truncate font-mono text-xs text-muted-foreground"
        title={monitor.url}
      >
        {monitor.url}
      </p>

      {/* Status badge */}
      <div className="mt-3 flex items-center gap-1.5">
        <span
          className={cn(
            "rounded-full border px-2 py-0.5 text-xs font-semibold",
            config.badge,
          )}
        >
          {config.label}
        </span>
      </div>

      {/* Uptime bar placeholder — real pings not available in list view */}
      <div className="mt-3 flex gap-[2px]">
        {Array.from({ length: 30 }).map((_, i) => (
          <span key={i} className="h-3 w-1.5 rounded-sm bg-muted" />
        ))}
      </div>
    </div>
  );
}
