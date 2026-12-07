import type { Metadata } from "next";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { BackHeader } from "@/components/app/BackHeader";
import { AskLayout } from "@/components/app/ai/AskLayout";
import { PrivateBadge } from "@/components/app/ai/PrivateBadge";
import { MAskSheet } from "@/components/mobile/ai/MAskSheet";
import { supabaseEnabled } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "ถาม AI" };

/** General question from /ai: answers draw on the latest round's top story in the mock. */
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [{ q }, session] = await Promise.all([searchParams, requireSession()]);
  const latest = await api.getLatestRound();
  const [top] = await api.getNews({ round: latest, plan: session.plan, topics: session.topics });
  // Live: general questions search the latest stories in the member's topics (no single story).
  const story = top && !supabaseEnabled() ? await api.getStory(top.id, session.plan) : null;
  return (
    <AppShell session={session} active="ai" mobile={<MAskSheet story={story} initialQ={q} back="/ai" about={`ตอบจากข่าวรอบ ${latest.slot}`} showStory={false} />}>
      <BackHeader href="/ai" title="ถาม AI" lead={`ตอบจากข่าวรอบ ${latest.slot} และข่าวย้อนหลังในแอป`}>
        <PrivateBadge />
      </BackHeader>
      <AskLayout story={story} initialQ={q} showStory={false} />
    </AppShell>
  );
}
