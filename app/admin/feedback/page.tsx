import { FeedbackView } from "@/components/admin/FeedbackView";
import { getFeedback } from "@/lib/admin";
import { PAGE_SIZE } from "@/lib/admin/page";
import { pageFrom, queryRecord, sortFrom, text, type SearchParams } from "@/lib/admin/search";

export const metadata = { title: "ความเห็น AI" };

export default async function FeedbackPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const data = await getFeedback({
    page: pageFrom(sp.page),
    pageSize: PAGE_SIZE,
    sort: sortFrom(sp.sort, ["createdAt", "memberName"], "createdAt.desc"),
  });
  return <FeedbackView data={data} query={queryRecord(sp, ["page", "sort"])} sort={text(sp.sort) || "createdAt.desc"} />;
}
