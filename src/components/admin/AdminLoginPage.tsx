"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { Activity } from "lucide-react";
import { requestOtpSchema, verifyOtpSchema } from "@/lib/schemas/payment.schema";
import type { RequestOtpInput, VerifyOtpInput } from "@/lib/schemas/payment.schema";
import { adminApi } from "@/lib/api/admin";
import { extractApiError } from "@/lib/api/handle-error";
import { useAdminStore } from "@/lib/stores/admin.store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Step = "email" | "otp";

export function AdminLoginPage() {
  const router = useRouter();
  const setAdminToken = useAdminStore((s) => s.setAdminToken);
  const [step, setStep] = useState<Step>("email");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [globalError, setGlobalError] = useState<string | null>(null);

  // Step 1 — Request OTP
  const emailForm = useForm<RequestOtpInput>({
    resolver: zodResolver(requestOtpSchema),
  });

  const onRequestOtp = async (data: RequestOtpInput) => {
    setGlobalError(null);
    try {
      await adminApi.requestOtp(data.email);
      setSubmittedEmail(data.email);
      setStep("otp");
    } catch (error) {
      const { message } = extractApiError(error);
      setGlobalError(message);
    }
  };

  // Step 2 — Verify OTP
  const otpForm = useForm<VerifyOtpInput>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { email: submittedEmail },
  });

  const onVerifyOtp = async (data: VerifyOtpInput) => {
    setGlobalError(null);
    try {
      const result = await adminApi.verifyOtp(data.email, data.code);
      setAdminToken(result.token);
      router.push("/admin/payment-requests");
    } catch (error) {
      const { message } = extractApiError(error);
      setGlobalError(message);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <Activity className="h-8 w-8 text-green-500" />
          <h1 className="text-2xl font-bold text-foreground">Admin Login</h1>
          <p className="text-sm text-muted-foreground">
            {step === "email"
              ? "Enter your admin email to receive a one-time code."
              : `Enter the 4-digit code sent to ${submittedEmail}`}
          </p>
        </div>

        {step === "email" ? (
          <form onSubmit={emailForm.handleSubmit(onRequestOtp)} className="space-y-4">
            {globalError && (
              <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {globalError}
              </p>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="email">Admin email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                {...emailForm.register("email")}
                aria-invalid={!!emailForm.formState.errors.email}
              />
              {emailForm.formState.errors.email && (
                <p className="text-xs text-destructive">
                  {emailForm.formState.errors.email.message}
                </p>
              )}
            </div>
            <Button type="submit" className="w-full" disabled={emailForm.formState.isSubmitting}>
              {emailForm.formState.isSubmitting ? "Sending…" : "Send code"}
            </Button>
          </form>
        ) : (
          <form
            onSubmit={otpForm.handleSubmit((data) =>
              onVerifyOtp({ ...data, email: submittedEmail }),
            )}
            className="space-y-4"
          >
            {globalError && (
              <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {globalError}
              </p>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="code">One-time code</Label>
              <Input
                id="code"
                placeholder="0000"
                maxLength={4}
                className="text-center tracking-[0.5em] text-xl font-bold"
                {...otpForm.register("code")}
                aria-invalid={!!otpForm.formState.errors.code}
              />
              {otpForm.formState.errors.code && (
                <p className="text-xs text-destructive">
                  {otpForm.formState.errors.code.message}
                </p>
              )}
              <p className="text-xs text-muted-foreground">Code expires in 1 minute.</p>
            </div>
            <Button type="submit" className="w-full" disabled={otpForm.formState.isSubmitting}>
              {otpForm.formState.isSubmitting ? "Verifying…" : "Verify"}
            </Button>
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setGlobalError(null);
                otpForm.reset();
              }}
              className="w-full text-center text-sm text-muted-foreground hover:text-foreground"
            >
              Back to email
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
