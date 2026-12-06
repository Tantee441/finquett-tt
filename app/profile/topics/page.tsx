import type { Metadata } from "next";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { BackHeader } from "@/components/app/BackHeader";
import { TopicsManager } from "@/components/app/profile/TopicsManager";

export const metadata: Metadata = { title: "หัวข้อที่ติดตาม" };

export default async function Page() {
  const session = await requireSession();
  const groups = await api.getTopicGroups();
  const pro = session.plan === "pro";
  return (
    <AppShell session={session} active="profile" mobileSame>
      <BackHeader href="/profile" title="หัวข้อที่ติดตาม" lead={pro ? "Pro ติดตามได้ไม่จำกัด เปลี่ยนแล้วมีผลทันที" : "แพ็กเกจ Free เลือกได้ 3 หัวข้อ การเปลี่ยนมีผลตั้งแต่ข่าวรอบ 06:00 พรุ่งนี้"} />
      <TopicsManager groups={groups} plan={session.plan} />
    </AppShell>
  );
}
