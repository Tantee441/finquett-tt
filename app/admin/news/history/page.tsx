import { NewsHistory } from "@/components/admin/NewsHistory";
import { getNewsDesk } from "@/lib/admin";

export const metadata = { title: "ประวัติที่เผยแพร่" };

export default async function NewsHistoryPage() {
  const desk = await getNewsDesk();
  return <NewsHistory desk={desk} />;
}
