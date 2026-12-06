import { MembersView } from "@/components/admin/MembersView";
import { listMembers } from "@/lib/admin";
import { PAGE_SIZE } from "@/lib/admin/page";
import { pageFrom, queryRecord, sortFrom, text, type SearchParams } from "@/lib/admin/search";

const KEYS = ["page", "q", "plan", "status", "from", "to", "sort"] as const;

export const metadata = { title: "สมาชิก" };

export default async function MembersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const result = await listMembers({
    page: pageFrom(sp.page),
    pageSize: PAGE_SIZE,
    filters: { q: text(sp.q), plan: text(sp.plan), status: text(sp.status), from: text(sp.from), to: text(sp.to) },
    sort: sortFrom(sp.sort, ["name", "signupAt", "lastActiveAt", "plan"], "signupAt.desc"),
  });
  return <MembersView result={result} query={queryRecord(sp, KEYS)} sort={text(sp.sort) || "signupAt.desc"} />;
}
