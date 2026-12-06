"use client";

import Link from "next/link";
import { Badge, Empty, Field, Kpi, PageHead, Panel } from "@/components/admin/Bits";
import { Pagination, SortHeader, useListQuery } from "@/components/admin/Pagination";
import { baht, num, pct, thaiStamp } from "@/lib/admin/format";
import { CYCLE_LABEL, METHOD_LABEL, PAYMENT_STATUS_LABEL, PLAN_LABEL, SUB_STATUS_LABEL } from "@/lib/admin/labels";
import type { PaymentSummary } from "@/lib/admin/queries";
import type { PageResult, Payment, PaymentMethod, PaymentStatus, Plan, Subscription } from "@/lib/admin/types";

export function PaymentsView({
  summary,
  payments,
  subscriptions,
  query,
  sort,
  subSort,
}: {
  summary: PaymentSummary;
  payments: PageResult<Payment>;
  subscriptions: PageResult<Subscription & { memberName: string }>;
  query: Record<string, string>;
  sort: string;
  subSort: string;
}) {
  const { replace } = useListQuery(query);
  const { replace: replaceSub } = useListQuery(query, "subPage");
  const k = summary.kpis;
  const status = (query.status ?? "all") as "all" | PaymentStatus;
  const method = (query.method ?? "all") as "all" | PaymentMethod;
  const plan = (query.plan ?? "all") as "all" | Plan;
  const exportQuery = new URLSearchParams();
  for (const key of ["status", "method", "plan", "sort"]) if (query[key]) exportQuery.set(key, query[key]);
  const exportHref = `/admin/payments/export${exportQuery.toString() ? `?${exportQuery}` : ""}`;

  return (
    <>
      <PageHead title="การชำระเงินและรายได้" lede="รายได้เดือนนี้คือเงินที่ตัดสำเร็จหักเงินคืน MRR นับเฉพาะ Pro ที่ยังใช้งานและพ้นช่วงทดลอง">
        <a className="adm-btn primary" href={exportHref}>
          ส่งออก CSV
        </a>
      </PageHead>
      <div className="adm-kpis">
        <Kpi label="MRR" value={baht(k.mrr)} hint="รายได้ประจำต่อเดือน" />
        <Kpi label="ARR" value={baht(k.arr)} hint="MRR × 12" />
        <Kpi label="ARPU" value={baht(k.arpu)} hint="MRR หารจำนวนสมาชิกทั้งหมด" />
        <Kpi label="คืนเงินเดือนนี้" value={baht(k.refundsMonth)} hint={`ตัดไม่สำเร็จ ${num(k.failedMonth)} รายการ`} />
      </div>
      <Panel title={`รายการชำระเงิน ${num(payments.total)} รายการ`}>
        <div className="adm-filters">
          <Field label="สถานะ">
            <select className="adm-select" value={status} onChange={(e) => replace({ status: e.target.value === "all" ? null : e.target.value }, true)}>
              <option value="all">ทั้งหมด</option>
              <option value="success">สำเร็จ</option>
              <option value="failed">ไม่สำเร็จ</option>
              <option value="refunded">คืนเงิน</option>
            </select>
          </Field>
          <Field label="ช่องทาง">
            <select className="adm-select" value={method} onChange={(e) => replace({ method: e.target.value === "all" ? null : e.target.value }, true)}>
              <option value="all">ทั้งหมด</option>
              <option value="card">บัตร</option>
              <option value="promptpay">พร้อมเพย์</option>
              <option value="apple">App Store</option>
              <option value="google">Google Play</option>
            </select>
          </Field>
          <Field label="แพ็กเกจ">
            <select className="adm-select" value={plan} onChange={(e) => replace({ plan: e.target.value === "all" ? null : e.target.value }, true)}>
              <option value="all">ทั้งหมด</option>
              <option value="pro">Pro</option>
              <option value="free">Free</option>
            </select>
          </Field>
        </div>
        {payments.items.length === 0 ? (
          <Empty>ไม่พบรายการ</Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <SortHeader label="วันที่" field="paidAt" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                  <SortHeader label="สมาชิก" field="memberName" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                  <th scope="col">สถานะ</th>
                  <th scope="col">ช่องทาง</th>
                  <SortHeader label="จำนวน" field="amount" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                  <th scope="col">แพ็กเกจ</th>
                  <th scope="col">อ้างอิง</th>
                </tr>
              </thead>
              <tbody>
                {payments.items.map((p) => (
                  <tr key={p.id}>
                    <td className="adm-num">{thaiStamp(p.paidAt)}</td>
                    <td>
                      <Link href={`/admin/members/${p.memberId}`}>{p.memberName}</Link>
                      <div className="adm-muted">{p.email}</div>
                    </td>
                    <td>
                      <Badge tone={p.status === "success" ? "good" : p.status === "failed" ? "bad" : "warn"}>{PAYMENT_STATUS_LABEL[p.status]}</Badge>
                    </td>
                    <td>{METHOD_LABEL[p.method]}</td>
                    <td className="adm-num">{baht(p.amount)}</td>
                    <td>
                      {PLAN_LABEL[p.plan]}
                      {p.cycle ? ` · ${CYCLE_LABEL[p.cycle]}` : ""}
                    </td>
                    <td className="adm-num">{p.reference}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={payments.page} total={payments.total} query={query} />
      </Panel>
      <Panel title={`การสมัครสมาชิก ${num(subscriptions.total)} รายการ`}>
        {subscriptions.items.length === 0 ? (
          <Empty>ไม่พบการสมัคร</Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <SortHeader label="สมาชิก" field="memberName" sort={subSort} onSort={(value) => replaceSub({ subSort: value }, true)} />
                  <th scope="col">สถานะ</th>
                  <th scope="col">รอบ</th>
                  <SortHeader label="จำนวน" field="amount" sort={subSort} onSort={(value) => replaceSub({ subSort: value }, true)} />
                  <SortHeader label="ต่ออายุ / สิ้นสุด" field="renewalAt" sort={subSort} onSort={(value) => replaceSub({ subSort: value }, true)} />
                </tr>
              </thead>
              <tbody>
                {subscriptions.items.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <Link href={`/admin/members/${s.memberId}`}>{s.memberName}</Link>
                    </td>
                    <td>{SUB_STATUS_LABEL[s.status]}</td>
                    <td>{CYCLE_LABEL[s.cycle]}</td>
                    <td className="adm-num">{baht(s.amount)}</td>
                    <td className="adm-num">{thaiStamp(s.renewalAt ?? s.endedAt ?? s.startedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={subscriptions.page} total={subscriptions.total} query={query} pageParam="subPage" />
        <p className="adm-note">อัตราแปลงเป็น Pro ทั้งบัญชีอยู่ที่ {pct(k.conversion)}</p>
      </Panel>
    </>
  );
}
