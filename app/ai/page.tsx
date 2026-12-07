import type { Metadata } from "next";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { AiHome } from "@/components/app/ai/AiHome";
import { PrivateBadge } from "@/components/app/ai/PrivateBadge";
import { MAiHome } from "@/components/mobile/ai/MAiHome";
import { RECENT } from "@/components/app/ai/AiHome";
import { supabaseEnabled } from "@/lib/supabase/env";
import { getLang } from "@/lib/lang-server";
import { shortDate } from "@/lib/story";

export type RecentChat = { q: string; m: string; href: string };

/** The member's latest saved conversations (preview without Supabase: the design sample). */
async function recentChats(userId: string): Promise<RecentChat[]> {
  if (!supabaseEnabled()) return RECENT;
  const { db } = await import("@/lib/supabase/server");
  const lang = await getLang();
  const { data } = await db().from("ai_threads").select("id,title,news_id,updated_at,news_items(headline)").eq("user_id", userId).order("updated_at", { ascending: false }).limit(4);
  return (data ?? []).map((r) => {
    const day = shortDate(new Date(new Date(r.updated_at).getTime() + 7 * 3600_000).toISOString().slice(0, 10), lang);
    const news = (r.news_items as unknown as { headline: string } | null)?.headline;
    return { q: r.title, m: news ? `${news.slice(0, 40)}, ${day}` : day, href: r.news_id ? `/story/${r.news_id}/ask?thread=${r.id}` : `/ai/ask?thread=${r.id}` };
  });
}

export const metadata: Metadata = { title: "ถาม AI" };

export default async function Page() {
  const session = await requireSession();
  const round = await api.getLatestRound();
  const [news, recent] = await Promise.all([api.getNews({ round, plan: session.plan, topics: session.topics }), recentChats(session.userId)]);
  return (
    <AppShell session={session} active="ai" mobileNav="ai" mobile={<MAiHome recent={recent} />}>
      <header style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 30, lineHeight: 1.25, fontWeight: 700 }}>ถาม AI</h1>
          <p style={{ margin: "4px 0 0", fontSize: 15, color: "#5B6476" }}>AI ตอบจากข่าวในแอปพร้อมแหล่งอ้างอิง อธิบายศัพท์ เทียบแหล่งข่าว หรือสรุปให้สั้นลงก็ได้</p>
        </div>
        <PrivateBadge />
      </header>
      <AiHome fromNews={news.slice(0, 3)} slot={round.slot} recent={recent} />
    </AppShell>
  );
}
