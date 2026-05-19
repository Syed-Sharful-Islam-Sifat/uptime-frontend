"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Activity } from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/schemas/auth.schema";
import { authApi } from "@/lib/api/auth";
import { setTokenCookieAction } from "@/app/actions/auth.actions";
import { extractApiError } from "@/lib/api/handle-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";

export function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered") === "true";
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginInput) => {
    setGlobalError(null);
    setNeedsVerification(false);
    try {
      const result = await authApi.login(data);
      await setTokenCookieAction(result.token);
      router.push("/dashboard");
    } catch (error) {
      const { status, message } = extractApiError(error);
      if (status === 403) {
        setNeedsVerification(true);
        setVerificationEmail(getValues("email"));
      } else {
        setGlobalError(message);
      }
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <Activity className="h-8 w-8 text-green-500" />
          <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
          <p className="text-sm text-muted-foreground">Log in to your account</p>
        </div>

        {registered && (
          <div className="rounded-md bg-blue-500/10 px-3 py-2 text-sm text-blue-500 border border-blue-500/20">
            Account created. Check your inbox before logging in.
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {globalError && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {globalError}
            </p>
          )}

          {needsVerification && (
            <div className="rounded-md bg-amber-500/10 px-3 py-2 text-sm text-amber-500 border border-amber-500/20">
              Please verify your email before logging in.{" "}
              <ResendLink email={verificationEmail} />
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="jane@example.com"
              {...register("email")}
              aria-invalid={!!errors.email}
            />
            {errors.email && (
              <p className="text-xs text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Your password"
              {...register("password")}
              aria-invalid={!!errors.password}
            />
            {errors.password && (
              <p className="text-xs text-destructive">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Logging in…" : "Log in"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-medium text-foreground hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}

function ResendLink({ email }: { email: string }) {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleResend = async () => {
    setLoading(true);
    try {
      const { authApi: api } = await import("@/lib/api/auth");
      await api.resendVerification({ email });
      setSent(true);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  if (sent) return <span>Link sent!</span>;
  return (
    <button
      type="button"
      onClick={handleResend}
      disabled={loading}
      className="underline hover:no-underline disabled:opacity-50"
    >
      {loading ? "Sending…" : "Resend link →"}
    </button>
  );
}
