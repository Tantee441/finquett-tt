import type { Metadata } from "next";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { AiHome } from "@/components/app/ai/AiHome";
import { PrivateBadge } from "@/components/app/ai/PrivateBadge";
import { MAiHome } from "@/components/mobile/ai/MAiHome";

export const metadata: Metadata = { title: "ถาม AI" };

export default async function Page() {
  const session = await requireSession();
  const round = await api.getLatestRound();
  const news = await api.getNews({ round, plan: session.plan, topics: session.topics });
  return (
    <AppShell session={session} active="ai" mobileNav="ai" mobile={<MAiHome />}>
      <header style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 30, lineHeight: 1.25, fontWeight: 700 }}>ถาม AI</h1>
          <p style={{ margin: "4px 0 0", fontSize: 15, color: "#5B6476" }}>AI ตอบจากข่าวในแอปพร้อมแหล่งอ้างอิง อธิบายศัพท์ เทียบแหล่งข่าว หรือสรุปให้สั้นลงก็ได้</p>
        </div>
        <PrivateBadge />
      </header>
      <AiHome fromNews={news.slice(0, 3)} slot={round.slot} />
    </AppShell>
  );
}
