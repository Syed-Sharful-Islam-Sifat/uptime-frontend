"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { ArrowUpRight, MessageCircle, Plus } from "lucide-react";
import { createMonitorSchema, type CreateMonitorInput } from "@/lib/schemas/monitor.schema";
import { createMonitorAction } from "@/app/actions/monitor.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { useState } from "react";
import type { Plan, PlanConfig } from "@/types/payment";

interface AddMonitorDialogProps {
  isAtLimit: boolean;
  plan: Plan;
  plans: { free: PlanConfig; paid: PlanConfig };
  telegramChatId: string | null;
}

export function AddMonitorDialog({ isAtLimit, plan, plans, telegramChatId }: AddMonitorDialogProps) {
  const [open, setOpen] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);
  const [telegramEnabled, setTelegramEnabled] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateMonitorInput>({
    resolver: zodResolver(createMonitorSchema),
  });

  const handleClose = (o: boolean) => {
    setOpen(o);
    if (!o) {
      reset();
      setGlobalError(null);
      setShowUpgradePrompt(false);
      setTelegramEnabled(false);
    }
  };

  const onSubmit = async (data: CreateMonitorInput) => {
    setGlobalError(null);
    const result = await createMonitorAction({
      name: data.name,
      url: data.url,
      telegram_chat_id: telegramEnabled && telegramChatId ? telegramChatId : undefined,
    });
    if (result.success) {
      reset();
      setOpen(false);
    } else if (result.planLimitReached) {
      setShowUpgradePrompt(true);
    } else {
      const message = result.error ?? "Something went wrong";
      if (
        message.toLowerCase().includes("url") ||
        message.toLowerCase().includes("already monitoring")
      ) {
        setError("url", { message });
      } else {
        setGlobalError(message);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          disabled={isAtLimit}
          title={isAtLimit ? "Upgrade to add more monitors" : undefined}
        >
          <Plus className="h-4 w-4" />
          Add monitor
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a monitor</DialogTitle>
          <DialogDescription>
            We&apos;ll check the URL every {plans[plan].check_interval_minutes} minute
            {plans[plan].check_interval_minutes !== 1 ? "s" : ""} and alert you when it
            goes down.
          </DialogDescription>
        </DialogHeader>

        {showUpgradePrompt ? (
          <div className="space-y-4 py-2">
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-400">
              <p className="font-semibold">Monitor limit reached</p>
              <p className="mt-1 text-amber-400/80">
                {plan === "free"
                  ? `Free plan allows ${plans.free.monitors} monitors. Upgrade to the paid plan to monitor up to ${plans.paid.monitors} services.`
                  : `You've reached the paid plan limit of ${plans.paid.monitors} monitors.`}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => handleClose(false)}>
                Cancel
              </Button>
              {plan === "free" && (
                <Button asChild>
                  <Link href="/settings" onClick={() => handleClose(false)}>
                    <ArrowUpRight className="mr-1.5 h-4 w-4" />
                    Upgrade plan
                  </Link>
                </Button>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {globalError && (
              <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {globalError}
              </p>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="Production API"
                {...register("name")}
                aria-invalid={!!errors.name}
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                placeholder="https://api.example.com/health"
                {...register("url")}
                aria-invalid={!!errors.url}
              />
              {errors.url && (
                <p className="text-xs text-destructive">{errors.url.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={telegramEnabled}
                  onChange={(e) => setTelegramEnabled(e.target.checked)}
                  disabled={!telegramChatId}
                  className="h-4 w-4 rounded border-border accent-green-500 disabled:opacity-40"
                />
                <span className="flex items-center gap-1.5">
                  <MessageCircle className="h-4 w-4 text-muted-foreground" />
                  Enable Telegram alerts
                </span>
              </Label>
              {!telegramChatId && (
                <p className="text-xs text-muted-foreground pl-6">
                  Connect Telegram in{" "}
                  <Link href="/settings" onClick={() => handleClose(false)} className="underline underline-offset-2 hover:text-foreground">
                    Settings
                  </Link>{" "}
                  to enable this.
                </p>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleClose(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Adding…" : "Add monitor"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
