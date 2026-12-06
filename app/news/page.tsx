import type { Metadata } from "next";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { NewsBrowser } from "@/components/app/news/NewsBrowser";
import { MNews } from "@/components/mobile/news/MNews";

export const metadata: Metadata = { title: "News" };

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [session, { q }] = await Promise.all([requireSession(), searchParams]);
  const news = await api.getNews({ plan: session.plan, topics: session.topics });
  return (
    <AppShell session={session} active="news" mobileNav="news" mobile={<MNews news={news} plan={session.plan} initialQ={q ?? ""} />}>
      <NewsBrowser news={news} plan={session.plan} initialQ={q ?? ""} />
    </AppShell>
  );
}
