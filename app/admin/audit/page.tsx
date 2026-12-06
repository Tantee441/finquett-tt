import { AuditView } from "@/components/admin/AuditView";
import { listAudit } from "@/lib/admin";
import { PAGE_SIZE } from "@/lib/admin/page";
import { pageFrom, queryRecord, sortFrom, text, type SearchParams } from "@/lib/admin/search";

const KEYS = ["page", "q", "role", "sort"] as const;

export const metadata = { title: "บันทึกการทำงาน" };

export default async function AuditPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const result = await listAudit({
    page: pageFrom(sp.page),
    pageSize: PAGE_SIZE,
    filters: { q: text(sp.q), role: text(sp.role) },
    sort: sortFrom(sp.sort, ["at", "actor"], "at.desc"),
  });
  return <AuditView result={result} query={queryRecord(sp, KEYS)} sort={text(sp.sort) || "at.desc"} />;
}
