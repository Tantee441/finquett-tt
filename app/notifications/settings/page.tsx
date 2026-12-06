import type { Metadata } from "next";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { BackHeader } from "@/components/app/BackHeader";
import { NotificationsClient } from "@/components/app/notifications/NotificationsClient";

export const metadata: Metadata = { title: "ตั้งค่าการแจ้งเตือน" };

export default async function Page() {
  const session = await requireSession();
  return (
    <AppShell session={session} active="notifications" mobileSame>
      <BackHeader href="/notifications" title="ตั้งค่าการแจ้งเตือน" lead="เลือกว่าอยากรับแจ้งเตือนเรื่องไหน" />
      <div style={{ maxWidth: 560 }}>
        <NotificationsClient plan={session.plan} settingsOnly />
      </div>
    </AppShell>
  );
}
