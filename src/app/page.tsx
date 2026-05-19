import Link from "next/link";
import { Activity, ArrowRight, CheckCircle2, Zap } from "lucide-react";
import { paymentServerApi } from "@/lib/api/payment";
import { DashboardPreview } from "@/components/landing/DashboardPreview";

function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.244-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  );
}

export default async function LandingPage() {
  const plans = await paymentServerApi.getPlans();
  const free = plans.free;
  const paid = plans.paid;

  return (
    <div className="flex min-h-screen flex-col bg-[#0f172a] text-slate-100">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-5 md:px-12">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-green-500" />
          <span className="font-semibold text-white">Uptime Monitor</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="text-sm font-medium text-slate-300 transition-colors hover:text-white"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-green-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-green-400"
          >
            Get started free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center md:px-12">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-3 py-1 text-sm text-green-400">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
          All systems operational
        </div>

        <h1 className="max-w-3xl text-5xl font-bold leading-tight tracking-tight text-white md:text-6xl">
          Know the instant your site{" "}
          <span className="text-green-500">goes down</span>
        </h1>

        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#2AABEE]/30 bg-[#2AABEE]/10 px-4 py-1.5 text-sm text-[#2AABEE]">
          <TelegramIcon className="h-4 w-4 shrink-0" />
          Site down? You&apos;ll know instantly — via Telegram.
        </div>

        <p className="mt-6 max-w-xl text-lg text-slate-400">
          Uptime Monitor checks your websites and APIs every{" "}
          {free.check_interval_minutes} minutes and alerts you on Telegram the
          moment something breaks — before your users notice.
        </p>

        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
          <Link
            href="/register"
            className="flex items-center gap-2 rounded-lg bg-green-500 px-6 py-3 font-semibold text-white shadow-lg shadow-green-500/20 transition-all hover:bg-green-400 hover:shadow-green-400/30"
          >
            Start monitoring for free
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-slate-700 px-6 py-3 font-semibold text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
          >
            Log in to dashboard
          </Link>
        </div>

        <p className="mt-6 text-sm text-slate-500">
          Free plan available · Pay via bKash · No credit card needed
        </p>

        {/* Product preview */}
        <div className="mt-20 flex w-full justify-center">
          <DashboardPreview />
        </div>

        {/* Features */}
        <div className="mt-20 grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
          {(
            [
              {
                icon: Zap,
                iconClass: "text-green-500",
                title: `${free.check_interval_minutes}-minute checks`,
                desc: `Monitors run on a ${free.check_interval_minutes}-minute cron so you never wait long for status updates.`,
                cardClass: "border-slate-800 bg-slate-900",
              },
              {
                icon: TelegramIcon,
                iconClass: "text-[#2AABEE]",
                title: "Telegram alerts",
                desc: "Get an instant message the moment a monitor flips to down — and when it recovers.",
                cardClass:
                  "border-[#2AABEE]/30 bg-slate-900 ring-1 ring-[#2AABEE]/10",
              },
              {
                icon: CheckCircle2,
                iconClass: "text-green-500",
                title: "Uptime history",
                desc: "Full ping history with latency chart and uptime percentage for every monitor.",
                cardClass: "border-slate-800 bg-slate-900",
              },
            ] as const
          ).map(({ icon: Icon, iconClass, title, desc, cardClass }) => (
            <div
              key={title}
              className={`rounded-xl border p-5 text-left ${cardClass}`}
            >
              <Icon className={`mb-3 h-5 w-5 ${iconClass}`} />
              <h3 className="font-semibold text-white">{title}</h3>
              <p className="mt-1 text-sm text-slate-400">{desc}</p>
            </div>
          ))}
        </div>

        {/* Pricing */}
        <div className="mt-20 w-full max-w-2xl">
          <h2 className="mb-8 text-2xl font-bold text-white">Simple, honest pricing</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Free */}
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-left">
              <p className="text-sm font-medium text-slate-400">{free.name}</p>
              <p className="mt-2 text-4xl font-bold text-white">৳0</p>
              <p className="mt-1 text-sm text-slate-500">forever</p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
                <PricingItem>Up to {free.monitors} monitors</PricingItem>
                <PricingItem>{free.check_interval_minutes}-minute checks</PricingItem>
                <PricingItem>Telegram alerts</PricingItem>
                <PricingItem>Full ping history</PricingItem>
              </ul>
              <Link
                href="/register"
                className="mt-6 block w-full rounded-lg border border-slate-700 py-2.5 text-center text-sm font-semibold text-slate-200 transition-colors hover:border-slate-500 hover:text-white"
              >
                Get started
              </Link>
            </div>

            {/* Paid */}
            <div className="relative rounded-xl border border-green-500/40 bg-slate-900 p-6 text-left ring-1 ring-green-500/20">
              <span className="absolute right-4 top-4 rounded-full border border-green-500/20 bg-green-500/10 px-2.5 py-0.5 text-xs font-semibold text-green-400">
                Popular
              </span>
              <p className="text-sm font-medium text-slate-400">{paid.name}</p>
              <p className="mt-2 text-4xl font-bold text-white">৳{paid.price_bdt}</p>
              <p className="mt-1 text-sm text-slate-500">per {paid.duration_days} days</p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
                <PricingItem highlight>Up to {paid.monitors} monitors</PricingItem>
                <PricingItem highlight>
                  {paid.check_interval_minutes}-minute checks
                </PricingItem>
                <PricingItem>Telegram alerts</PricingItem>
                <PricingItem>Full ping history</PricingItem>
                <PricingItem>Pay via bKash — no card needed</PricingItem>
              </ul>
              <Link
                href="/register"
                className="mt-6 block w-full rounded-lg bg-green-500 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-green-400"
              >
                Start free, upgrade anytime
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800 px-6 py-5 text-center text-sm text-slate-600 md:px-12">
        &copy; {new Date().getFullYear()} Uptime Monitor. Built to keep your services healthy.
      </footer>
    </div>
  );
}

function PricingItem({
  children,
  highlight = false,
}: {
  children: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <li className="flex items-center gap-2">
      <CheckCircle2
        className={`h-4 w-4 shrink-0 ${highlight ? "text-green-500" : "text-slate-600"}`}
      />
      <span className={highlight ? "font-medium text-white" : ""}>{children}</span>
    </li>
  );
}
