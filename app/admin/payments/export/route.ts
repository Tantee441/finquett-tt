import { listPayments } from "@/lib/admin/queries";
import { sortFrom, text } from "@/lib/admin/search";
import { CYCLE_LABEL, METHOD_LABEL, PAYMENT_STATUS_LABEL, PLAN_LABEL } from "@/lib/admin/labels";
import { thaiStamp } from "@/lib/admin/format";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const read = (key: string) => url.searchParams.get(key) ?? "";
  const page = await listPayments({
    page: 1,
    pageSize: 100000,
    filters: { status: text(read("status")), method: text(read("method")), plan: text(read("plan")) },
    sort: sortFrom(read("sort"), ["paidAt", "amount", "memberName"], "paidAt.desc"),
  });
  const header = ["วันที่", "สมาชิก", "อีเมล", "สถานะ", "ช่องทาง", "จำนวนเงิน", "แพ็กเกจ", "รอบ", "เลขอ้างอิง"];
  const body = page.items.map((p) => [thaiStamp(p.paidAt), p.memberName, p.email, PAYMENT_STATUS_LABEL[p.status], METHOD_LABEL[p.method], String(p.amount), PLAN_LABEL[p.plan], p.cycle ? CYCLE_LABEL[p.cycle] : "", p.reference]);
  const csv = [header, ...body].map((line) => line.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\r\n");
  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=finquett-payments.csv",
    },
  });
}
