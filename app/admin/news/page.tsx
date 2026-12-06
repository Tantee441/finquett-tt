import { NewsMonitor } from "@/components/admin/NewsMonitor";
import { getNewsDesk } from "@/lib/admin";

export const metadata = { title: "ภาพรวมข่าว" };

export default async function NewsMonitorPage() {
  const desk = await getNewsDesk();
  return <NewsMonitor desk={desk} />;
}
