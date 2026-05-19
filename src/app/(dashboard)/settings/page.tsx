import { cookies } from "next/headers";
import { BillingPage } from "@/components/settings/BillingPage";
import { TelegramSection } from "@/components/settings/TelegramSection";
import { paymentServerApi } from "@/lib/api/payment";
import { telegramServerApi } from "@/lib/api/telegram";
import { getActivePlan } from "@/lib/plan";

export default async function SettingsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  const [paymentStatus, plans, telegramStatus] = await Promise.all([
    paymentServerApi.getStatus(token),
    paymentServerApi.getPlans(),
    telegramServerApi.getStatus(token),
  ]);

  const plan = paymentStatus
    ? getActivePlan(paymentStatus.plan, paymentStatus.paid_until)
    : "free";

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your account and billing</p>
      </div>
      <TelegramSection initialStatus={telegramStatus} />
      <BillingPage
        initialPlan={plan}
        initialPaidUntil={paymentStatus?.paid_until ?? null}
        plans={plans}
      />
    </div>
  );
}
