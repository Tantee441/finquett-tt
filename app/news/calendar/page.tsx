import type { Metadata } from "next";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { BackHeader } from "@/components/app/BackHeader";
import { CalendarView } from "@/components/app/news/CalendarView";
import { MHeader } from "@/components/mobile/MobileParts";

export const metadata: Metadata = { title: "ปฏิทินข่าว" };

export default async function Page() {
  const session = await requireSession();
  const [news, days] = await Promise.all([api.getNews({ plan: session.plan, topics: session.topics }), api.getDayCounts(session.topics)]);
  const live = days ? { counts: days.counts, today: days.today } : {};
  return (
    <AppShell
      session={session}
      active="news"
      mobileNav="news"
      mobile={
        <>
          <MHeader back="/news" title="ปฏิทินข่าว" />
          <div className="fq-mpad">
            <CalendarView news={news} plan={session.plan} compact {...live} />
          </div>
        </>
      }
    >
      <BackHeader href="/news" title="ปฏิทินข่าว" lead="ดูข่าวย้อนหลังของแต่ละวัน แตะวันที่เพื่อดูข่าวของวันนั้น" />
      <CalendarView news={news} plan={session.plan} {...live} />
    </AppShell>
  );
}
