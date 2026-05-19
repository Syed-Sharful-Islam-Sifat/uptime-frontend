import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { monitorsApi } from "@/lib/api/monitors";
import { MonitorDetailPage } from "@/components/monitors/MonitorDetailPage";

interface MonitorDetailProps {
  params: Promise<{ id: string }>;
}

export default async function MonitorDetail({ params }: MonitorDetailProps) {
  const { id } = await params;
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const monitor = await monitorsApi.getById(id, token);
  if (!monitor) notFound();
  return <MonitorDetailPage monitor={monitor} />;
}
