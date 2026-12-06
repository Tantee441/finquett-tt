import type { Metadata } from "next";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { BackHeader } from "@/components/app/BackHeader";
import { CalendarView } from "@/components/app/news/CalendarView";

export const metadata: Metadata = { title: "ปฏิทินข่าว" };

export default async function Page() {
  const session = await requireSession();
  const news = await api.getNews({ plan: session.plan });
  return (
    <AppShell session={session} active="news">
      <BackHeader href="/news" title="ปฏิทินข่าว" lead="ดูข่าวย้อนหลังของแต่ละวัน แตะวันที่เพื่อดูข่าวของวันนั้น" />
      <CalendarView news={news} plan={session.plan} />
    </AppShell>
  );
}
