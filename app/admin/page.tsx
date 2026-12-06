import { DashboardView } from "@/components/admin/DashboardView";
import { getDashboard } from "@/lib/admin";

export const metadata = { title: { absolute: "แดชบอร์ด · FINQUETT Backoffice" } };

export default async function AdminHomePage() {
  const data = await getDashboard();
  return <DashboardView data={data} />;
}
