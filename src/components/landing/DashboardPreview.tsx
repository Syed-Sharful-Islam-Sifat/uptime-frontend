import { Activity, LayoutDashboard, Settings } from "lucide-react";

// ── Fake data ─────────────────────────────────────────────────────────────────

type Status = "up" | "down" | "pending";

const MONITORS: { name: string; url: string; status: Status; bars: Status[] }[] = [
  {
    name: "API Server",
    url: "api.example.com/health",
    status: "up",
    bars: Array.from({ length: 30 }, (_, i) => (i === 13 ? "down" : "up")),
  },
  {
    name: "Web App",
    url: "app.example.com",
    status: "up",
    bars: Array.from({ length: 30 }, (_, i) =>
      i === 3 || i === 16 ? "down" : "up",
    ),
  },
  {
    name: "Admin Panel",
    url: "admin.example.com",
    status: "down",
    bars: Array.from({ length: 30 }, (_, i) => (i < 18 ? "up" : "down")),
  },
];

const PINGS: { status: "up" | "down"; code: number | null; latency: number | null; ago: string }[] =
  [
    { status: "up", code: 200, latency: 122, ago: "2m ago" },
    { status: "up", code: 200, latency: 135, ago: "7m ago" },
    { status: "up", code: 200, latency: 118, ago: "12m ago" },
    { status: "down", code: null, latency: null, ago: "17m ago" },
    { status: "up", code: 200, latency: 142, ago: "22m ago" },
  ];

// ── Helpers ───────────────────────────────────────────────────────────────────

const STATUS_DOT: Record<Status, string> = {
  up: "bg-green-500 shadow-[0_0_5px_#22c55e]",
  down: "bg-red-500",
  pending: "bg-amber-500",
};

const STATUS_BADGE: Record<Status, string> = {
  up: "bg-green-500/10 text-green-500 border-green-500/20",
  down: "bg-red-500/10 text-red-500 border-red-500/20",
  pending: "bg-amber-500/10 text-amber-500 border-amber-500/20",
};

const STATUS_LABEL: Record<Status, string> = { up: "Up", down: "Down", pending: "Pending" };

const BAR_COLOR: Record<Status, string> = {
  up: "bg-green-500",
  down: "bg-red-500/70",
  pending: "bg-amber-500",
};

// SVG chart path (precomputed from 15 latency points, viewBox 0 0 320 80)
// gap at index 4 (null / down ping)
const CHART_LINE_1 = "M 0 31 L 23 26 L 46 33 L 69 29";
const CHART_AREA_1 = "M 0 80 L 0 31 L 23 26 L 46 33 L 69 29 L 69 80 Z";
const CHART_LINE_2 =
  "M 114 23 L 137 25 L 160 30 L 183 18 L 206 28 L 229 31 L 251 24 L 274 29 L 297 27 L 320 33";
const CHART_AREA_2 =
  "M 114 80 L 114 23 L 137 25 L 160 30 L 183 18 L 206 28 L 229 31 L 251 24 L 274 29 L 297 27 L 320 33 L 320 80 Z";

// ── Sub-components ────────────────────────────────────────────────────────────

function BrowserChrome({ url, children }: { url: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-700/50 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.6)]">
      <div className="flex items-center gap-3 border-b border-slate-700/50 bg-slate-800/90 px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-500/70" />
        </div>
        <div className="mx-2 flex-1 rounded-md bg-slate-700/50 px-3 py-0.5 text-center font-mono text-xs text-slate-400">
          {url}
        </div>
      </div>
      <div className="flex bg-slate-950">{children}</div>
    </div>
  );
}

function MockSidebar({ active }: { active: "dashboard" | "settings" }) {
  return (
    <div className="flex w-14 shrink-0 flex-col items-center gap-1 border-r border-slate-800 bg-slate-900/80 py-3">
      <div className="mb-3">
        <Activity className="h-4 w-4 text-green-500" />
      </div>
      <div
        className={`rounded-lg p-2 ${active === "dashboard" ? "bg-slate-700/70" : ""}`}
      >
        <LayoutDashboard className={`h-4 w-4 ${active === "dashboard" ? "text-white" : "text-slate-500"}`} />
      </div>
      <div
        className={`rounded-lg p-2 ${active === "settings" ? "bg-slate-700/70" : ""}`}
      >
        <Settings className={`h-4 w-4 ${active === "settings" ? "text-white" : "text-slate-500"}`} />
      </div>
      <div className="flex-1" />
      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-green-500/20">
        <span className="text-[10px] font-bold text-green-400">JD</span>
      </div>
    </div>
  );
}

function MonitorCard({
  name,
  url,
  status,
  bars,
}: {
  name: string;
  url: string;
  status: Status;
  bars: Status[];
}) {
  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-800/60 p-4">
      <div className="flex items-center gap-2">
        <span className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_DOT[status]}`} />
        <span className="truncate font-semibold text-white">{name}</span>
      </div>
      <p className="mt-1 truncate font-mono text-xs text-slate-400">{url}</p>
      <div className="mt-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[status]}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[status].split(" ")[0]}`} />
          {STATUS_LABEL[status]}
        </span>
      </div>
      <div className="mt-3 flex gap-[2px]">
        {bars.map((s, i) => (
          <span key={i} className={`h-3 w-1.5 rounded-sm ${BAR_COLOR[s]}`} />
        ))}
      </div>
    </div>
  );
}

function DashboardContent() {
  return (
    <div className="flex-1 overflow-hidden p-5">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-white">All Monitors</h1>
          <p className="text-xs text-slate-400">3 / 3 monitors used</p>
        </div>
        <button className="rounded-lg bg-green-500 px-3 py-1.5 text-xs font-semibold text-white">
          + Add Monitor
        </button>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {MONITORS.map((m) => (
          <MonitorCard key={m.name} {...m} />
        ))}
      </div>
    </div>
  );
}

function LatencyChart() {
  return (
    <svg
      viewBox="0 0 320 80"
      preserveAspectRatio="none"
      className="h-[80px] w-full"
    >
      {/* Area fills */}
      <path d={CHART_AREA_1} fill="#22c55e" fillOpacity="0.08" />
      <path d={CHART_AREA_2} fill="#22c55e" fillOpacity="0.08" />
      {/* Lines */}
      <path
        d={CHART_LINE_1}
        fill="none"
        stroke="#22c55e"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={CHART_LINE_2}
        fill="none"
        stroke="#22c55e"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DetailContent() {
  return (
    <div className="flex-1 overflow-hidden p-5">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${STATUS_BADGE.up}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT.up.split(" ")[0]}`} />
          Up
        </span>
        <div>
          <h1 className="text-base font-bold text-white">API Server</h1>
          <p className="font-mono text-xs text-slate-400">api.example.com/health</p>
        </div>
      </div>

      {/* Uptime stat */}
      <div className="mb-4 inline-flex items-baseline gap-1.5 rounded-lg border border-slate-700/60 bg-slate-800/60 px-4 py-2">
        <span className="text-2xl font-bold text-green-400">98.5%</span>
        <span className="text-xs text-slate-400">uptime</span>
      </div>

      {/* Chart */}
      <div className="mb-4 rounded-lg border border-slate-700/60 bg-slate-800/40 p-3">
        <p className="mb-2 text-xs font-medium text-slate-400">Response Time</p>
        <LatencyChart />
        <div className="mt-1 flex justify-between text-[10px] text-slate-600">
          <span>22m ago</span>
          <span>now</span>
        </div>
      </div>

      {/* Ping table */}
      <div>
        <p className="mb-2 text-xs font-medium text-slate-400">Ping History</p>
        <div className="overflow-hidden rounded-lg border border-slate-700/60">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-700/60 bg-slate-800/60 text-slate-500">
                <th className="px-3 py-2 text-left font-medium">Status</th>
                <th className="px-3 py-2 text-left font-medium">Code</th>
                <th className="px-3 py-2 text-left font-medium">Latency</th>
                <th className="px-3 py-2 text-left font-medium">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/40">
              {PINGS.map((ping, i) => (
                <tr key={i} className="bg-slate-800/30">
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-block h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[ping.status].split(" ")[0]}`}
                      />
                      <span className={ping.status === "up" ? "text-white" : "text-red-400"}>
                        {ping.status === "up" ? "Up" : "Down"}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-300">
                    {ping.code ?? "—"}
                  </td>
                  <td className="px-3 py-2 text-slate-300">
                    {ping.latency != null ? `${ping.latency}ms` : "—"}
                  </td>
                  <td className="px-3 py-2 text-slate-500">{ping.ago}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export function DashboardPreview() {
  return (
    <div className="w-full max-w-4xl space-y-5 px-4">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white">See it in action</h2>
        <p className="mt-2 text-sm text-slate-400">
          A live dashboard from day one — no configuration required.
        </p>
      </div>

      {/* Dashboard view */}
      <BrowserChrome url="app.uptimemonitor.xyz/dashboard">
        <MockSidebar active="dashboard" />
        <DashboardContent />
      </BrowserChrome>

      {/* Monitor detail view */}
      <BrowserChrome url="app.uptimemonitor.xyz/dashboard/monitors/1">
        <MockSidebar active="dashboard" />
        <DetailContent />
      </BrowserChrome>
    </div>
  );
}
