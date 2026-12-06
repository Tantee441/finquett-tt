import { NewsSchedule } from "@/components/admin/NewsSchedule";
import { getNewsDesk } from "@/lib/admin";

export const metadata = { title: "ตารางเผยแพร่" };

export default async function NewsSchedulePage() {
  const desk = await getNewsDesk();
  return <NewsSchedule desk={desk} />;
}
