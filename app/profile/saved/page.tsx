import type { Metadata } from "next";
import { api } from "@/lib/api";
import { requireSession } from "@/lib/session";
import { AppShell } from "@/components/app/AppShell";
import { BackHeader } from "@/components/app/BackHeader";
import { MyNewsList } from "@/components/app/profile/MyNewsList";

export const metadata: Metadata = { title: "ข่าวของฉัน" };

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const session = await requireSession();
  const { tab } = await searchParams;
  const news = await api.getNews({ plan: session.plan });
  return (
    <AppShell session={session} active="saved" mobileSame>
      <BackHeader href="/profile" title="ข่าวของฉัน" lead="ข่าวที่ถูกใจและบันทึกไว้อ่านทีหลัง" />
      <MyNewsList news={news} plan={session.plan} initial={tab === "saved" ? "saved" : "liked"} />
    </AppShell>
  );
}
