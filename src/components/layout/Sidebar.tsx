"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, LayoutDashboard, Settings, Menu, X, LogOut, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/lib/stores/ui.store";
import { logoutAction } from "@/app/actions/auth.actions";
import { Button } from "@/components/ui/button";
import type { Plan } from "@/types/payment";

interface SidebarProps {
  user?: {
    first_name: string;
    last_name: string;
    email: string;
  } | null;
  plan?: Plan;
}

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/settings", label: "Settings", icon: Settings, exact: false },
];

export function Sidebar({ user, plan = "free" }: SidebarProps) {
  const pathname = usePathname();
  const { isSidebarOpen, toggleSidebar } = useUIStore();

  return (
    <>
      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={toggleSidebar}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 z-30 flex h-full w-60 flex-col border-r border-border bg-card transition-transform duration-200",
          "lg:translate-x-0 lg:static lg:z-auto",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 border-b border-border px-4">
          <Activity className="h-5 w-5 text-green-500" />
          <span className="font-semibold text-foreground">Uptime Monitor</span>
          <button
            className="ml-auto rounded-md p-1 hover:bg-accent lg:hidden"
            onClick={toggleSidebar}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map(({ href, label, icon: Icon, exact }) => {
            const isActive = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Plan badge + user section */}
        <div className="border-t border-border p-3 space-y-1">
          {/* Plan indicator */}
          {plan === "free" ? (
            <Link
              href="/settings"
              className="flex items-center justify-between rounded-md px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                Free plan
              </span>
              <span className="flex items-center gap-0.5 text-amber-400 font-medium">
                Upgrade <ArrowUpRight className="h-3 w-3" />
              </span>
            </Link>
          ) : (
            <div className="flex items-center gap-1.5 rounded-md px-3 py-2 text-xs text-green-400">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
              Paid plan
            </div>
          )}

          {user && (
            <p className="truncate px-3 py-1 text-sm font-medium text-foreground">
              {user.first_name} {user.last_name}
            </p>
          )}

          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}

export function SidebarToggle() {
  const { toggleSidebar } = useUIStore();
  return (
    <Button variant="ghost" size="icon" className="lg:hidden" onClick={toggleSidebar}>
      <Menu className="h-5 w-5" />
      <span className="sr-only">Toggle sidebar</span>
    </Button>
  );
}
