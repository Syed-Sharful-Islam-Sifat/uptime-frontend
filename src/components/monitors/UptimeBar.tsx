import { cn } from "@/lib/utils";
import type { Ping } from "@/types/ping";

interface UptimeBarProps {
  pings: Pick<Ping, "status">[];
  maxBlocks?: number;
}

export function UptimeBar({ pings, maxBlocks = 30 }: UptimeBarProps) {
  const recent = pings.slice(0, maxBlocks);

  if (recent.length === 0) {
    return (
      <div className="flex gap-[2px]">
        {Array.from({ length: maxBlocks }).map((_, i) => (
          <span key={i} className="h-4 w-1.5 rounded-sm bg-muted" />
        ))}
      </div>
    );
  }

  const padded = [
    ...Array.from({ length: Math.max(0, maxBlocks - recent.length) }).map(() => null),
    ...recent,
  ];

  return (
    <div className="flex gap-[2px]">
      {padded.map((ping, i) => (
        <span
          key={i}
          className={cn(
            "h-4 w-1.5 rounded-sm",
            ping === null ? "bg-muted" : ping.status === "up" ? "bg-green-500" : "bg-red-500",
          )}
        />
      ))}
    </div>
  );
}
