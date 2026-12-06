import { AdminsView } from "@/components/admin/AdminsView";
import { getAdminDesk } from "@/lib/admin";

export const metadata = { title: "ผู้ดูแล" };

export default async function AdminsPage() {
  const data = await getAdminDesk();
  return <AdminsView data={data} />;
}
