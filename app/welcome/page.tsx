import type { Metadata } from "next";
import { requireSession } from "@/lib/session";
import { CenterTop } from "@/components/onboarding/CenterTop";
import { Tour } from "@/components/onboarding/Tour";

export const metadata: Metadata = { title: "ยินดีต้อนรับ" };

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
