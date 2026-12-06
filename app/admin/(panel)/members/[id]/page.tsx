import { notFound } from "next/navigation";
import { MemberDetail } from "@/components/admin/MemberDetail";
import { getMember, listMemberIds } from "@/lib/admin";
import { PAGE_SIZE } from "@/lib/admin/page";
import { pageFrom, queryRecord, sortFrom, type SearchParams } from "@/lib/admin/search";

const KEYS = ["payPage", "subPage", "fbPage", "paySort", "subSort", "fbSort"] as const;

export const metadata = { title: "รายละเอียดสมาชิก" };

export async function generateStaticParams() {
  // Only the static preview export pre-renders these; the real site renders them on request
  // (so a build never needs database access).
  if (process.env.PREVIEW_EXPORT !== "1") return [];
  const ids = await listMemberIds();
  return ids.map((id) => ({ id }));
}

export default async function MemberPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> }) {
  const { id } = await params;
  const sp = await searchParams;
  const detail = await getMember(id, {
    payments: { page: pageFrom(sp.payPage), pageSize: PAGE_SIZE, sort: sortFrom(sp.paySort, ["paidAt", "amount"], "paidAt.desc") },
    subscriptions: { page: pageFrom(sp.subPage), pageSize: PAGE_SIZE, sort: sortFrom(sp.subSort, ["startedAt"], "startedAt.desc") },
    feedback: { page: pageFrom(sp.fbPage), pageSize: PAGE_SIZE, sort: sortFrom(sp.fbSort, ["createdAt"], "createdAt.desc") },
  });
  if (!detail) notFound();
  return <MemberDetail detail={detail} query={queryRecord(sp, KEYS)} />;
}
