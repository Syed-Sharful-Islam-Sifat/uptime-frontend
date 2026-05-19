import { cookies } from "next/headers";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { paymentServerApi } from "@/lib/api/payment";
import { getActivePlan } from "@/lib/plan";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  let user = null;
  let plan: "free" | "paid" = "free";

  if (token) {
    const [userRes, paymentStatus] = await Promise.allSettled([
      fetch(`${process.env.API_URL}/api/v1/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => (r.ok ? r.json() : null)),
      paymentServerApi.getStatus(token),
    ]);

    if (userRes.status === "fulfilled" && userRes.value) {
      user = userRes.value?.result?.user ?? null;
    }

    if (paymentStatus.status === "fulfilled" && paymentStatus.value) {
      plan = getActivePlan(paymentStatus.value.plan, paymentStatus.value.paid_until);
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar user={user} plan={plan} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
