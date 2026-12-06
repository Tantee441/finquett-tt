import { AuditView } from "@/components/admin/AuditView";
import { getAudit } from "@/lib/admin";

export const metadata = { title: "บันทึกการทำงาน" };

export default async function AuditPage() {
  const events = await getAudit();
  return <AuditView events={events} />;
}
