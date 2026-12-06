import { NewsHistory } from "@/components/admin/NewsHistory";
import { listPublishedNews } from "@/lib/admin";
import { PAGE_SIZE } from "@/lib/admin/page";
import { pageFrom, queryRecord, sortFrom, text, type SearchParams } from "@/lib/admin/search";

const KEYS = ["page", "categoryId", "sort"] as const;

export const metadata = { title: "ประวัติที่เผยแพร่" };

export default async function NewsHistoryPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const data = await listPublishedNews({
    page: pageFrom(sp.page),
    pageSize: PAGE_SIZE,
    filters: { categoryId: text(sp.categoryId) },
    sort: sortFrom(sp.sort, ["publishedAt"], "publishedAt.desc"),
  });
  return <NewsHistory data={data} query={queryRecord(sp, KEYS)} sort={text(sp.sort) || "publishedAt.desc"} />;
}
