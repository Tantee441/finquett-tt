import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { requireSession } from "@/lib/session";
import { api } from "@/lib/api";
import { WRAPS, type Period } from "@/lib/wraps";
import { WrapStory } from "@/components/app/wrap/WrapStory";

type Props = { params: Promise<{ period: string }> };

export function generateStaticParams() {
  return [{ period: "weekly" }, { period: "monthly" }];
}

export const metadata: Metadata = { title: "Finance Wrap แบบ Story" };

export default async function Page({ params }: Props) {
  const [{ period }, session] = await Promise.all([params, requireSession()]);
  if (period !== "weekly" && period !== "monthly") notFound();
  if (session.plan !== "pro" && process.env.PREVIEW_EXPORT !== "1") redirect("/pro");
  const d = (await api.getWrap(period as Period)) ?? WRAPS[period as Period];
  return <WrapStory d={d} period={period as Period} />;
}
