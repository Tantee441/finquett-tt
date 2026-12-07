import type { Metadata } from "next";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { NewsBrowser } from "@/components/app/news/NewsBrowser";
import { MNews } from "@/components/mobile/news/MNews";

export const metadata: Metadata = { title: "News" };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [session, { q }] = await Promise.all([requireSession(), searchParams]);
  const [news, days] = await Promise.all([api.getNews({ plan: session.plan, topics: session.topics }), api.getDayCounts(session.topics)]);
  // Preview without Supabase: count the sample stories, dated up to 5 Dec 2026.
  const cal = days ?? { today: "2026-12-05", counts: news.reduce<Record<string, number>>((c, n) => ((c[n.round.date] = (c[n.round.date] ?? 0) + 1), c), {}) };
  return (
    <AppShell session={session} active="news" mobileNav="news" mobile={<MNews news={news} plan={session.plan} initialQ={q ?? ""} topics={session.topics} />}>
      <NewsBrowser news={news} plan={session.plan} initialQ={q ?? ""} today={cal.today} counts={cal.counts} topics={session.topics} />
    </AppShell>
  );
}
