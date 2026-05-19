import type { Monitor } from "@/types/monitor";

export const statusConfig = {
  up: {
    label: "Up",
    dot: "bg-green-500",
    badge: "bg-green-500/10 text-green-500 border-green-500/20",
  },
  down: {
    label: "Down",
    dot: "bg-red-500",
    badge: "bg-red-500/10 text-red-500 border-red-500/20",
  },
  pending: {
    label: "Pending",
    dot: "bg-amber-500",
    badge: "bg-amber-500/10 text-amber-500 border-amber-500/20",
  },
} as const;

export const getStatus = (status: Monitor["status"]) => statusConfig[status];
