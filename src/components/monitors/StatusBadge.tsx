import { cn } from "@/lib/utils";
import { getStatus } from "@/lib/status";
import type { Monitor } from "@/types/monitor";

interface StatusBadgeProps {
  status: Monitor["status"];
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = getStatus(status);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold",
        config.badge,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", config.dot)} />
      {config.label}
    </span>
  );
}
