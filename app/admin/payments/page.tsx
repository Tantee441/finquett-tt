import { PaymentsView } from "@/components/admin/PaymentsView";
import { getPaymentSummary, listPayments, listSubscriptions } from "@/lib/admin";
import { PAGE_SIZE } from "@/lib/admin/page";
import { pageFrom, queryRecord, sortFrom, text, type SearchParams } from "@/lib/admin/search";

const KEYS = ["page", "subPage", "status", "method", "plan", "sort", "subSort"] as const;

export const metadata = { title: "การชำระเงิน" };

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const filters = { status: text(sp.status), method: text(sp.method), plan: text(sp.plan) };
  const [summary, payments, subscriptions] = await Promise.all([
    getPaymentSummary(),
    listPayments({ page: pageFrom(sp.page), pageSize: PAGE_SIZE, filters, sort: sortFrom(sp.sort, ["paidAt", "amount", "memberName"], "paidAt.desc") }),
    listSubscriptions({ page: pageFrom(sp.subPage), pageSize: PAGE_SIZE, sort: sortFrom(sp.subSort, ["renewalAt", "memberName", "amount"], "renewalAt.asc") }),
  ]);
  return (
    <PaymentsView
      summary={summary}
      payments={payments}
      subscriptions={subscriptions}
      query={queryRecord(sp, KEYS)}
      sort={text(sp.sort) || "paidAt.desc"}
      subSort={text(sp.subSort) || "renewalAt.asc"}
    />
  );
}
