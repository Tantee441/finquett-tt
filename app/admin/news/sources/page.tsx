import { NewsSources } from "@/components/admin/NewsSources";
import { listSources } from "@/lib/admin";
import { PAGE_SIZE } from "@/lib/admin/page";
import { pageFrom, queryRecord, type SearchParams } from "@/lib/admin/search";

export const metadata = { title: "แหล่งข่าว" };

export default async function NewsSourcesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const result = await listSources({ page: pageFrom(sp.page), pageSize: PAGE_SIZE, sort: { field: "name", dir: "asc" } });
  return <NewsSources result={result} query={queryRecord(sp, ["page"])} />;
}
