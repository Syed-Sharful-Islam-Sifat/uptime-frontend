export const queryKeys = {
  monitors: {
    all: ["monitors"] as const,
    byId: (id: number) => ["monitors", id] as const,
  },
  pings: {
    byMonitor: (monitorId: number) => ["pings", monitorId] as const,
  },
} as const;
