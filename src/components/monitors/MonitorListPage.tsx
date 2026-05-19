import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LiveRefresh } from "@/components/layout/LiveRefresh";
import { MonitorGrid } from "./MonitorGrid";
import { AddMonitorDialog } from "./AddMonitorDialog";
import type { Monitor } from "@/types/monitor";
import type { Plan, PlanConfig } from "@/types/payment";

interface MonitorListPageProps {
  initialMonitors: Monitor[];
  plan: Plan;
  paidUntil: string | null;
  plans: { free: PlanConfig; paid: PlanConfig };
  telegramChatId: string | null;
}

export function MonitorListPage({ initialMonitors, plan, plans, telegramChatId }: MonitorListPageProps) {
  const activePlanConfig = plans[plan];
  const limit = activePlanConfig.monitors;
  const isAtLimit = initialMonitors.length >= limit;
  const isPaid = plan === "paid";

  return (
    <div>
      <LiveRefresh intervalMs={30_000} />

      {/* Hard limit banner */}
      {!isPaid && isAtLimit && (
        <div className="mb-5 flex items-center justify-between rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-400">
          <span>You&apos;ve reached the free plan limit of {limit} monitors.</span>
          <Link
            href="/settings"
            className="flex items-center gap-1 font-semibold underline-offset-2 hover:underline"
          >
            Upgrade to paid <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Soft warning — 1 slot left */}
      {!isPaid && !isAtLimit && initialMonitors.length === limit - 1 && (
        <div className="mb-5 rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3 text-sm text-muted-foreground">
          1 monitor slot remaining on the free plan.{" "}
          <Link href="/settings" className="text-foreground underline-offset-2 hover:underline">
            Upgrade for up to {plans.paid.monitors}
          </Link>
        </div>
      )}

      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">All Monitors</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {initialMonitors.length} / {limit} monitors used
          </p>
        </div>
        <AddMonitorDialog isAtLimit={isAtLimit} plan={plan} plans={plans} telegramChatId={telegramChatId} />
      </div>

      <MonitorGrid monitors={initialMonitors} />
    </div>
  );
}
