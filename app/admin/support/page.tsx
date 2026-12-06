import { SupportView } from "@/components/admin/SupportView";
import { getTickets } from "@/lib/admin";

export const metadata = { title: "คำร้องเรียน" };

export default async function SupportPage() {
  const tickets = await getTickets();
  return <SupportView tickets={tickets} />;
}
