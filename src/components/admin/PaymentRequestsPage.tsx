"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Clock, LogOut } from "lucide-react";
import { adminApi } from "@/lib/api/admin";
import { extractApiError } from "@/lib/api/handle-error";
import { useAdminStore } from "@/lib/stores/admin.store";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { PaymentRequestWithUser } from "@/types/api";

export function PaymentRequestsPage() {
  const router = useRouter();
  const { adminToken, clearAdminToken } = useAdminStore();
  const [requests, setRequests] = useState<PaymentRequestWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionPending, setActionPending] = useState<number | null>(null);

  const fetchRequests = async () => {
    try {
      const data = await adminApi.getPaymentRequests();
      setRequests(data);
    } catch (err) {
      const { status, message } = extractApiError(err);
      if (status === 401 || status === 403) {
        clearAdminToken();
        router.push("/admin/login");
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!adminToken) {
      router.push("/admin/login");
      return;
    }
    fetchRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminToken]);

  const handleApprove = async (id: number) => {
    setActionPending(id);
    try {
      await adminApi.approveRequest(id);
      await fetchRequests();
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setActionPending(null);
    }
  };

  const handleReject = async (id: number) => {
    if (!window.confirm("Reject this payment request?")) return;
    setActionPending(id);
    try {
      await adminApi.rejectRequest(id);
      await fetchRequests();
    } catch (err) {
      setError(extractApiError(err).message);
    } finally {
      setActionPending(null);
    }
  };

  const handleLogout = () => {
    clearAdminToken();
    router.push("/admin/login");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Admin Panel</h1>
          <p className="text-sm text-muted-foreground">Payment Requests</p>
        </div>
        <Button variant="ghost" size="sm" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Log out
        </Button>
      </header>

      <main className="mx-auto max-w-4xl p-6 space-y-4">
        {error && (
          <div className="rounded-md bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-12 text-center text-muted-foreground">
            No pending payment requests.
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((req) => (
              <div
                key={req.id}
                className="rounded-xl border border-border bg-card p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                {/* Request info */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <StatusIcon status={req.status} />
                    <span className="font-semibold text-foreground">
                      {req.first_name} {req.last_name}
                    </span>
                    <span className="text-sm text-muted-foreground">&mdash; {req.email}</span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span>
                      Transaction:{" "}
                      <span className="font-mono text-foreground">{req.transaction_id}</span>
                    </span>
                    <span>
                      Phone: <span className="font-mono text-foreground">{req.phone_number}</span>
                    </span>
                    <span>
                      Amount:{" "}
                      <span className="font-semibold text-foreground">৳{req.amount}</span>
                    </span>
                    <span>
                      {new Date(req.created_at).toLocaleString("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </span>
                  </div>
                </div>

                {/* Actions — only for pending */}
                {req.status === "pending" && (
                  <div className="flex shrink-0 gap-2">
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-500 text-white"
                      onClick={() => handleApprove(req.id)}
                      disabled={actionPending === req.id}
                    >
                      {actionPending === req.id ? "…" : "Approve"}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleReject(req.id)}
                      disabled={actionPending === req.id}
                    >
                      Reject
                    </Button>
                  </div>
                )}

                {req.status !== "pending" && (
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      req.status === "approved"
                        ? "bg-green-500/10 text-green-400"
                        : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    {req.status === "approved" ? "Approved" : "Rejected"}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function StatusIcon({ status }: { status: string }) {
  if (status === "pending") return <Clock className="h-4 w-4 text-amber-400" />;
  if (status === "approved") return <CheckCircle2 className="h-4 w-4 text-green-500" />;
  return <XCircle className="h-4 w-4 text-red-400" />;
}
