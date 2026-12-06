import type { Metadata } from "next";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { NotificationsClient } from "@/components/app/notifications/NotificationsClient";

export const metadata: Metadata = { title: "การแจ้งเตือน" };

export default async function Page() {
  const session = await requireSession();
  return (
    <AppShell session={session} active="notifications" mobileSame>
      <NotificationsClient plan={session.plan} />
    </AppShell>
  );
}
