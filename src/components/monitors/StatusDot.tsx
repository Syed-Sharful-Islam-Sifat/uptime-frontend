import { cn } from "@/lib/utils";
import { getStatus } from "@/lib/status";
import type { Monitor } from "@/types/monitor";

interface StatusDotProps {
  status: Monitor["status"];
  className?: string;
}

export function StatusDot({ status, className }: StatusDotProps) {
  const config = getStatus(status);
  return (
    <span
      className={cn(
        "inline-block h-2.5 w-2.5 rounded-full flex-shrink-0",
        config.dot,
        status === "up" && "shadow-[0_0_6px_currentColor]",
        className,
      )}
      title={config.label}
    />
  );
}
