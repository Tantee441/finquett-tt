import type { Metadata } from "next";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { BackHeader } from "@/components/app/BackHeader";
import { AskLayout } from "@/components/app/ai/AskLayout";
import { PrivateBadge } from "@/components/app/ai/PrivateBadge";
import { MAskSheet } from "@/components/mobile/ai/MAskSheet";

export const metadata: Metadata = { title: "ถาม AI" };

/** General question from /ai. The question is read on the client from memory, not the URL. */
export default async function Page() {
  const session = await requireSession();
  const latest = await api.getLatestRound();
  const [top] = await api.getNews({ round: latest, plan: session.plan });
  const story = top ? await api.getStory(top.id, session.plan) : null;
  return (
    <AppShell session={session} active="ai" mobile={<MAskSheet story={story} back="/ai" about={`ตอบจากข่าวรอบ ${latest.slot}`} showStory={false} />}>
      <BackHeader href="/ai" title="ถาม AI" lead={`ตอบจากข่าวรอบ ${latest.slot} และข่าวย้อนหลังในแอป`}>
        <PrivateBadge />
      </BackHeader>
      <AskLayout story={story} showStory={false} />
    </AppShell>
  );
}
