import type { Metadata } from "next";
import { api } from "@/lib/api";
import { supabaseEnabled } from "@/lib/supabase/env";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { BackHeader } from "@/components/app/BackHeader";
import { MyNewsList } from "@/components/app/profile/MyNewsList";

export const metadata: Metadata = { title: "ข่าวของฉัน" };

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const session = await requireSession();
  const { tab } = await searchParams;
  // Liked + saved stories of this member (mock: the whole sample feed, filtered client-side).
  let ids: string[] | undefined;
  if (supabaseEnabled() && session.userId !== "u_demo") {
    const { getMeState } = await import("@/lib/server/me-state");
    const me = await getMeState();
    ids = [...new Set([...(me?.liked ?? []), ...(me?.saved ?? [])])];
  }
  const news = await api.getNews({ plan: session.plan, ids });
  return (
    <AppShell session={session} active="saved" mobileSame>
      <BackHeader href="/profile" title="ข่าวของฉัน" lead="ข่าวที่ถูกใจและบันทึกไว้อ่านทีหลัง" />
      <MyNewsList news={news} plan={session.plan} initial={tab === "saved" ? "saved" : "liked"} />
    </AppShell>
  );
}
