import type { Metadata } from "next";
import { requireSession } from "@/lib/session";
import { CenterTop } from "@/components/onboarding/CenterTop";
import { Tour } from "@/components/onboarding/Tour";
import { getT } from "@/lib/lang-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("ยินดีต้อนรับ", "Welcome") };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ step?: string }> }) {
  const { step } = await searchParams;
  const s = await requireSession();
  return (
    <main className="fq-center" id="main">
      <div className="fq-glow-a" aria-hidden="true" />
      <div className="fq-glow-b" aria-hidden="true" />
      <CenterTop skip="/permission" />
      <Tour nick={s.nickname} start={Number(step) || 1} />
    </main>
  );
}
