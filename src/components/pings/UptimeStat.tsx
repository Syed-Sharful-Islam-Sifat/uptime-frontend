interface UptimeStatProps {
  uptime: number;
}

export function UptimeStat({ uptime }: UptimeStatProps) {
  const color =
    uptime >= 99 ? "text-green-500" : uptime >= 95 ? "text-amber-500" : "text-red-500";

  return (
    <div className="flex items-baseline gap-2">
      <span className={`text-4xl font-bold tabular-nums ${color}`}>
        {uptime.toFixed(2)}%
      </span>
      <span className="text-sm text-muted-foreground">uptime (last 100 checks)</span>
    </div>
  );
}
