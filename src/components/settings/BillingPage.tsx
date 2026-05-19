"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Clock, XCircle, Copy, Check } from "lucide-react";
import { getPaymentStatusAction, submitPaymentRequestAction } from "@/app/actions/payment.actions";
import { paymentRequestSchema, type PaymentRequestInput } from "@/lib/schemas/payment.schema";
import { BKASH_NUMBER, getActivePlan } from "@/lib/plan";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PaymentStatusResult } from "@/types/api";
import type { Plan, PlanConfig } from "@/types/payment";

interface BillingPageProps {
  initialPlan: Plan;
  initialPaidUntil: string | null;
  plans: { free: PlanConfig; paid: PlanConfig };
}

export function BillingPage({ initialPlan, initialPaidUntil, plans }: BillingPageProps) {
  const [status, setStatus] = useState<PaymentStatusResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [isPolling, setIsPolling] = useState(false);

  const activePlan = status
    ? getActivePlan(status.plan, status.paid_until)
    : getActivePlan(initialPlan, initialPaidUntil);

  const latestRequest = status?.latest_request ?? null;
  const paidConfig = plans.paid;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PaymentRequestInput>({
    resolver: zodResolver(paymentRequestSchema),
    defaultValues: { amount: paidConfig.price_bdt },
  });

  useEffect(() => {
    getPaymentStatusAction().then((s) => { if (s) setStatus(s); }).catch(() => {});
  }, []);

  useEffect(() => {
    if (latestRequest?.status !== "pending") return;
    setIsPolling(true);
    const id = setInterval(async () => {
      const s = await getPaymentStatusAction();
      if (!s) return;
      setStatus(s);
      if (s.plan === "paid" || s.latest_request?.status !== "pending") {
        clearInterval(id);
        setIsPolling(false);
      }
    }, 30_000);
    return () => {
      clearInterval(id);
      setIsPolling(false);
    };
  }, [latestRequest?.status]);

  const onSubmit = async (data: PaymentRequestInput) => {
    setGlobalError(null);
    const result = await submitPaymentRequestAction(data);
    if (!result.success) {
      setGlobalError(result.error ?? "Something went wrong");
      return;
    }
    setSubmitSuccess(true);
    const updated = await getPaymentStatusAction();
    if (updated) setStatus(updated);
  };

  const copyBkash = () => {
    navigator.clipboard.writeText(BKASH_NUMBER).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="space-y-8">
      {/* Current plan */}
      <section className="rounded-xl border border-border bg-card p-6 space-y-4">
        <h2 className="text-base font-semibold text-foreground">Current plan</h2>
        <div className="flex items-center gap-3">
          <span
            className={`rounded-full border px-3 py-1 text-sm font-semibold ${
              activePlan === "paid"
                ? "border-green-500/30 bg-green-500/10 text-green-400"
                : "border-slate-600 bg-slate-800 text-slate-300"
            }`}
          >
            {plans[activePlan].name}
          </span>
          {activePlan === "paid" && (status?.paid_until ?? initialPaidUntil) && (
            <span className="text-sm text-muted-foreground">
              Valid until{" "}
              {new Date(status?.paid_until ?? initialPaidUntil!).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg border border-border bg-background p-3">
            <p className="text-muted-foreground">Monitors allowed</p>
            <p className="mt-1 text-xl font-bold text-foreground">
              {plans[activePlan].monitors}
            </p>
          </div>
          <div className="rounded-lg border border-border bg-background p-3">
            <p className="text-muted-foreground">Check interval</p>
            <p className="mt-1 text-xl font-bold text-foreground">
              {plans[activePlan].check_interval_minutes} min
            </p>
          </div>
        </div>
      </section>

      {/* Pending status banner */}
      {latestRequest?.status === "pending" && (
        <section className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-5">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div>
            <p className="font-semibold text-amber-300">Payment under review</p>
            <p className="mt-1 text-sm text-amber-400/80">
              Your payment request was submitted on{" "}
              {new Date(latestRequest.created_at).toLocaleString()}. You will be upgraded
              within a few hours after verification.
            </p>
            {isPolling && (
              <p className="mt-1.5 text-xs text-amber-500/70">
                Checking status every 30 seconds…
              </p>
            )}
          </div>
        </section>
      )}

      {latestRequest?.status === "rejected" && (
        <section className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-5">
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
          <div>
            <p className="font-semibold text-red-300">Payment could not be verified</p>
            <p className="mt-1 text-sm text-red-400/80">
              Your payment request was rejected. Please double-check the transaction ID and
              phone number, then submit a new request or contact support.
            </p>
          </div>
        </section>
      )}

      {/* Upgrade section */}
      {activePlan === "free" && latestRequest?.status !== "pending" && (
        <section className="rounded-xl border border-border bg-card p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-foreground">Upgrade to Paid</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              ৳{paidConfig.price_bdt} / {paidConfig.duration_days} days · Up to{" "}
              {paidConfig.monitors} monitors · {paidConfig.check_interval_minutes}-minute checks
            </p>
          </div>

          {/* Step 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-foreground">
                1
              </span>
              <p className="text-sm font-medium text-foreground">
                Send ৳{paidConfig.price_bdt} to this bKash number
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5">
              <span className="flex-1 font-mono text-sm font-semibold tracking-wider text-foreground">
                {BKASH_NUMBER}
              </span>
              <button
                type="button"
                onClick={copyBkash}
                className="text-muted-foreground transition-colors hover:text-foreground"
                title="Copy"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              Use &ldquo;Send Money&rdquo; in your bKash app. Note the Transaction ID from the
              confirmation SMS.
            </p>
          </div>

          {/* Step 2 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-foreground">
                2
              </span>
              <p className="text-sm font-medium text-foreground">Submit your payment details</p>
            </div>

            {submitSuccess ? (
              <div className="flex items-center gap-2 text-sm text-green-400">
                <CheckCircle2 className="h-4 w-4" />
                Request submitted! We&apos;ll review and upgrade your account within a few hours.
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
                {globalError && (
                  <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {globalError}
                  </p>
                )}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="transaction_id">Transaction ID</Label>
                    <Input
                      id="transaction_id"
                      placeholder="e.g. 8N67GH5KL2"
                      {...register("transaction_id")}
                      aria-invalid={!!errors.transaction_id}
                    />
                    {errors.transaction_id && (
                      <p className="text-xs text-destructive">
                        {errors.transaction_id.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="phone_number">Your bKash number</Label>
                    <Input
                      id="phone_number"
                      placeholder="01XXXXXXXXX"
                      {...register("phone_number")}
                      aria-invalid={!!errors.phone_number}
                    />
                    {errors.phone_number && (
                      <p className="text-xs text-destructive">{errors.phone_number.message}</p>
                    )}
                  </div>
                </div>
                <input type="hidden" {...register("amount", { valueAsNumber: true })} />
                <Button type="submit" disabled={isSubmitting} className="w-full">
                  {isSubmitting
                    ? "Submitting…"
                    : `Submit payment of ৳${paidConfig.price_bdt}`}
                </Button>
              </form>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
