import { cookies } from "next/headers";
import { MonitorListPage } from "@/components/monitors/MonitorListPage";
import { monitorsApi } from "@/lib/api/monitors";
import { paymentServerApi } from "@/lib/api/payment";
import { telegramServerApi } from "@/lib/api/telegram";
import { getActivePlan } from "@/lib/plan";

export default async function Dashboard() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  const [monitors, paymentStatus, plans, telegramStatus] = await Promise.all([
    monitorsApi.getAll(token),
    paymentServerApi.getStatus(token),
    paymentServerApi.getPlans(),
    telegramServerApi.getStatus(token),
  ]);

  const plan = paymentStatus
    ? getActivePlan(paymentStatus.plan, paymentStatus.paid_until)
    : "free";

  return (
    <MonitorListPage
      initialMonitors={monitors}
      plan={plan}
      paidUntil={paymentStatus?.paid_until ?? null}
      plans={plans}
      telegramChatId={telegramStatus?.chat_id ?? null}
    />
  );
}
