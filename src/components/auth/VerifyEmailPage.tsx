"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, Loader2, Activity } from "lucide-react";
import { authApi } from "@/lib/api/auth";
import { extractApiError } from "@/lib/api/handle-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type VerifyState = "loading" | "success" | "error";

export function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [state, setState] = useState<VerifyState>("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [resendEmail, setResendEmail] = useState("");
  const [resendSent, setResendSent] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      setState("error");
      setErrorMessage("No verification token found in the link.");
      return;
    }

    authApi
      .verifyEmail(token)
      .then(() => setState("success"))
      .catch((error) => {
        const { message } = extractApiError(error);
        setState("error");
        setErrorMessage(message);
      });
  }, [token]);

  const handleResend = async () => {
    if (!resendEmail) return;
    setResendLoading(true);
    try {
      await authApi.resendVerification({ email: resendEmail });
      setResendSent(true);
    } catch {
      // ignore
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm space-y-6 text-center">
        <Activity className="mx-auto h-8 w-8 text-green-500" />

        {state === "loading" && (
          <div className="space-y-3">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
            <p className="text-muted-foreground">Verifying your email…</p>
          </div>
        )}

        {state === "success" && (
          <div className="space-y-4">
            <CheckCircle2 className="mx-auto h-12 w-12 text-green-500" />
            <div>
              <h1 className="text-xl font-bold text-foreground">Email verified!</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                You can now log in to your account.
              </p>
            </div>
            <Button asChild className="w-full">
              <Link href="/login">Go to Login</Link>
            </Button>
          </div>
        )}

        {state === "error" && (
          <div className="space-y-4">
            <XCircle className="mx-auto h-12 w-12 text-destructive" />
            <div>
              <h1 className="text-xl font-bold text-foreground">Verification failed</h1>
              <p className="mt-1 text-sm text-muted-foreground">{errorMessage}</p>
            </div>

            {!resendSent ? (
              <div className="space-y-3 text-left">
                <p className="text-sm text-muted-foreground">Request a new verification link:</p>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={resendEmail}
                  onChange={(e) => setResendEmail(e.target.value)}
                />
                <Button
                  className="w-full"
                  onClick={handleResend}
                  disabled={resendLoading || !resendEmail}
                >
                  {resendLoading ? "Sending…" : "Send new link"}
                </Button>
              </div>
            ) : (
              <p className="text-sm text-green-500">
                If that email is registered and unverified, a new link has been sent.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
