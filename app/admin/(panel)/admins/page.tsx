import { AdminsView } from "@/components/admin/AdminsView";
import { getAdminDesk } from "@/lib/admin";
import { PAGE_SIZE } from "@/lib/admin/page";
import { pageFrom, queryRecord, sortFrom, text, type SearchParams } from "@/lib/admin/search";

export const metadata = { title: "ผู้ดูแล" };

export default async function AdminsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const data = await getAdminDesk({
    page: pageFrom(sp.page),
    pageSize: PAGE_SIZE,
    sort: sortFrom(sp.sort, ["name", "lastSeenAt"], "name.asc"),
  });
  return <AdminsView data={data} query={queryRecord(sp, ["page", "sort"])} sort={text(sp.sort) || "name.asc"} />;
}
