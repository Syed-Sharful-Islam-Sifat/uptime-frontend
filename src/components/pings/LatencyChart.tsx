"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { Ping } from "@/types/ping";

interface LatencyChartProps {
  pings: Ping[];
}

export function LatencyChart({ pings }: LatencyChartProps) {
  const chartData = [...pings].reverse().map((p) => ({
    time: new Date(p.checked_at).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    latency: p.latency,
    status: p.status,
  }));

  if (chartData.length === 0) {
    return (
      <div>
        <h2 className="mb-3 text-lg font-semibold text-foreground">Response Time</h2>
        <div className="flex h-[200px] items-center justify-center rounded-lg border border-border">
          <p className="text-sm text-muted-foreground">No data yet</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-3 text-lg font-semibold text-foreground">Response Time</h2>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={chartData}>
          <XAxis
            dataKey="time"
            tick={{ fontSize: 11, fill: "currentColor" }}
            tickLine={false}
            axisLine={false}
            className="text-muted-foreground"
          />
          <YAxis
            unit="ms"
            tick={{ fontSize: 11, fill: "currentColor" }}
            tickLine={false}
            axisLine={false}
            className="text-muted-foreground"
            width={55}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "rgb(var(--card))",
              border: "1px solid rgb(var(--border))",
              borderRadius: "8px",
              fontSize: "12px",
            }}
            formatter={(value) =>
              value != null ? [`${value}ms`, "Latency"] : ["Timeout", "Status"]
            }
          />
          <Line
            type="monotone"
            dataKey="latency"
            stroke="#22c55e"
            strokeWidth={2}
            dot={false}
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
