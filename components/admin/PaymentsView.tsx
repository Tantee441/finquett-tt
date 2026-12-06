"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, Empty, Field, Kpi, PageHead, Panel } from "@/components/admin/Bits";
import { baht, num, pct, thaiStamp } from "@/lib/admin/format";
import { CYCLE_LABEL, METHOD_LABEL, PAYMENT_STATUS_LABEL, PLAN_LABEL, SUB_STATUS_LABEL } from "@/lib/admin/labels";
import type { PaymentsData } from "@/lib/admin/queries";
import type { PaymentMethod, PaymentStatus, Plan } from "@/lib/admin/types";

export function PaymentsView({ data }: { data: PaymentsData }) {
  const [status, setStatus] = useState<"all" | PaymentStatus>("all");
  const [method, setMethod] = useState<"all" | PaymentMethod>("all");
  const [plan, setPlan] = useState<"all" | Plan>("all");
  const k = data.kpis;

  const rows = useMemo(
    () => data.payments.filter((p) => (status === "all" || p.status === status) && (method === "all" || p.method === method) && (plan === "all" || p.plan === plan)),
    [data.payments, status, method, plan],
  );

  function exportCsv() {
    const header = ["วันที่", "สมาชิก", "อีเมล", "สถานะ", "ช่องทาง", "จำนวนเงิน", "แพ็กเกจ", "รอบ", "เลขอ้างอิง"];
    const body = rows.map((p) => [thaiStamp(p.paidAt), p.memberName, p.email, PAYMENT_STATUS_LABEL[p.status], METHOD_LABEL[p.method], String(p.amount), PLAN_LABEL[p.plan], p.cycle ? CYCLE_LABEL[p.cycle] : "", p.reference]);
    const csv = [header, ...body].map((line) => line.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "finquett-payments.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const subs = data.subscriptions
    .map((s) => ({ ...s, member: data.members.find((m) => m.id === s.memberId) }))
    .sort((a, b) => Date.parse(a.renewalAt ?? a.endedAt ?? a.startedAt) - Date.parse(b.renewalAt ?? b.endedAt ?? b.startedAt));

  return (
    <>
      <PageHead title="การชำระเงินและรายได้" lede="รายได้เดือนนี้คือเงินที่ตัดสำเร็จหักเงินคืน MRR นับเฉพาะ Pro ที่ยังใช้งานและพ้นช่วงทดลอง">
        <button type="button" className="adm-btn primary" onClick={exportCsv}>
          ส่งออก CSV
        </button>
      </PageHead>
      <div className="adm-kpis">
        <Kpi label="MRR" value={baht(k.mrr)} hint="รายได้ประจำต่อเดือน" />
        <Kpi label="ARR" value={baht(k.arr)} hint="MRR × 12" />
        <Kpi label="ARPU" value={baht(k.arpu)} hint="MRR หารจำนวนสมาชิกทั้งหมด" />
        <Kpi label="คืนเงินเดือนนี้" value={baht(k.refundsMonth)} hint={`ตัดไม่สำเร็จ ${num(k.failedMonth)} รายการ`} />
      </div>
      <Panel title={`รายการชำระเงิน ${num(rows.length)} รายการ`}>
        <div className="adm-filters">
          <Field label="สถานะ">
            <select className="adm-select" value={status} onChange={(e) => setStatus(e.target.value as "all" | PaymentStatus)}>
              <option value="all">ทั้งหมด</option>
              <option value="success">สำเร็จ</option>
              <option value="failed">ไม่สำเร็จ</option>
              <option value="refunded">คืนเงิน</option>
            </select>
          </Field>
          <Field label="ช่องทาง">
            <select className="adm-select" value={method} onChange={(e) => setMethod(e.target.value as "all" | PaymentMethod)}>
              <option value="all">ทั้งหมด</option>
              <option value="card">บัตร</option>
              <option value="promptpay">พร้อมเพย์</option>
              <option value="apple">App Store</option>
              <option value="google">Google Play</option>
            </select>
          </Field>
          <Field label="แพ็กเกจ">
            <select className="adm-select" value={plan} onChange={(e) => setPlan(e.target.value as "all" | Plan)}>
              <option value="all">ทั้งหมด</option>
              <option value="pro">Pro</option>
              <option value="free">Free</option>
            </select>
          </Field>
        </div>
        {rows.length === 0 ? (
          <Empty>ไม่พบรายการ</Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th scope="col">วันที่</th>
                  <th scope="col">สมาชิก</th>
                  <th scope="col">สถานะ</th>
                  <th scope="col">ช่องทาง</th>
                  <th scope="col">จำนวน</th>
                  <th scope="col">แพ็กเกจ</th>
                  <th scope="col">อ้างอิง</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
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
      </Panel>
      <Panel title="การสมัครสมาชิก">
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th scope="col">สมาชิก</th>
                <th scope="col">สถานะ</th>
                <th scope="col">รอบ</th>
                <th scope="col">จำนวน</th>
                <th scope="col">ต่ออายุ / สิ้นสุด</th>
              </tr>
            </thead>
            <tbody>
              {subs.map((s) => (
                <tr key={s.id}>
                  <td>
                    <Link href={`/admin/members/${s.memberId}`}>{s.member?.name ?? s.memberId}</Link>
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
        <p className="adm-note">อัตราแปลงเป็น Pro ทั้งบัญชีอยู่ที่ {pct(k.conversion)}</p>
      </Panel>
    </>
  );
}
