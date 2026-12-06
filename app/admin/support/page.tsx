import { SupportView } from "@/components/admin/SupportView";
import { getTicket, listTickets } from "@/lib/admin";
import { PAGE_SIZE } from "@/lib/admin/page";
import { pageFrom, queryRecord, text, type SearchParams } from "@/lib/admin/search";

export const metadata = { title: "คำร้องเรียน" };

export default async function SupportPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const result = await listTickets({ page: pageFrom(sp.page), pageSize: PAGE_SIZE, sort: { field: "createdAt", dir: "desc" } });
  const ticketId = text(sp.ticket);
  const selected = ticketId ? await getTicket(ticketId) : null;
  return <SupportView result={result} selected={selected} query={queryRecord(sp, ["page", "ticket"])} />;
}