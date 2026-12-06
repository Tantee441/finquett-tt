import type { Metadata } from "next";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { BackHeader } from "@/components/app/BackHeader";
import { TopicsManager } from "@/components/app/profile/TopicsManager";
import { getT } from "@/lib/lang-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("หัวข้อที่ติดตาม", "Followed topics") };
}

export default async function Page() {
  const t = await getT();
  const session = await requireSession();
  const groups = await api.getTopicGroups();
  const pro = session.plan === "pro";
  return (
    <AppShell session={session} active="profile" mobileSame>
      <BackHeader href="/profile" title={t("หัวข้อที่ติดตาม", "Followed topics")} lead={pro ? t("Pro ติดตามได้ไม่จำกัด เปลี่ยนแล้วมีผลทันที", "Pro follows unlimited topics, and changes apply immediately") : t("แพ็กเกจ Free เลือกได้ 3 หัวข้อ การเปลี่ยนมีผลตั้งแต่ข่าวรอบ 06:00 พรุ่งนี้", "The Free plan has 3 topics. Changes apply from tomorrow's 06:00 round.")} />
      <TopicsManager groups={groups} plan={session.plan} />
    </AppShell>
  );
}
