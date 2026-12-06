import { NewsList } from "@/components/admin/NewsList";
import { listNewsItems } from "@/lib/admin";
import { PAGE_SIZE } from "@/lib/admin/page";
import { pageFrom, queryRecord, sortFrom, text, type SearchParams } from "@/lib/admin/search";

const KEYS = ["page", "q", "status", "categoryId", "sourceId", "flagged", "sort"] as const;

export const metadata = { title: "รายการข่าว" };

export default async function NewsItemsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const data = await listNewsItems({
    page: pageFrom(sp.page),
    pageSize: PAGE_SIZE,
    filters: { q: text(sp.q), status: text(sp.status), categoryId: text(sp.categoryId), sourceId: text(sp.sourceId), flagged: text(sp.flagged) },
    sort: sortFrom(sp.sort, ["fetchedAt", "headline", "status"], "fetchedAt.desc"),
  });
  return <NewsList data={data} query={queryRecord(sp, KEYS)} sort={text(sp.sort) || "fetchedAt.desc"} />;
}
