import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { BackHeader } from "@/components/app/BackHeader";
import { AskLayout } from "@/components/app/ai/AskLayout";
import { PrivateBadge } from "@/components/app/ai/PrivateBadge";
import { MAskSheet } from "@/components/mobile/ai/MAskSheet";

export const metadata: Metadata = { title: "ถาม AI เกี่ยวกับข่าว" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, session] = await Promise.all([params, requireSession()]);
  const story = await api.getStory(id, session.plan);
  if (!story) notFound();
  return (
    <AppShell session={session} active="ai" mobile={<MAskSheet story={story} back={`/story/${id}`} about={`เกี่ยวกับข่าว ${story.category}`} />}>
      <BackHeader href={`/story/${id}`} title="ถาม AI เกี่ยวกับข่าว" lead={story.title}>
        <PrivateBadge />
      </BackHeader>
      <AskLayout story={story} />
    </AppShell>
  );
}
