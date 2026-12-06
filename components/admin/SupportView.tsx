"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge, Empty, PageHead, Panel } from "@/components/admin/Bits";
import { usePreview } from "@/components/admin/AdminUi";
import { useAdminAction } from "@/lib/admin/client";
import { Pagination, useListQuery } from "@/components/admin/Pagination";
import { thaiStamp } from "@/lib/admin/format";
import { TICKET_CATEGORY_LABEL, TICKET_STATUS_LABEL } from "@/lib/admin/labels";
import type { PageResult, Ticket, TicketStatus } from "@/lib/admin/types";

export function SupportView({ result, selected, query }: { result: PageResult<Ticket>; selected: Ticket | null; query: Record<string, string> }) {
  const [rows, setRows] = useState(result.items);
  const [override, setOverride] = useState<Ticket | null>(null);
  const [reply, setReply] = useState("");
  const { notify, dialog } = usePreview();
  const act = useAdminAction(notify);
  const { replace } = useListQuery(query);
  useEffect(() => {
    setRows(result.items);
    setOverride(null);
  }, [result.items]);
  const activeId = query.ticket ?? result.items[0]?.id ?? "";
  const ticket = override?.id === activeId ? override : rows.find((t) => t.id === activeId) ?? (selected?.id === activeId ? selected : rows[0]);

  async function setStatus(id: string, status: TicketStatus) {
    if (!(await act("ticket.status", { id, status }, { ok: status === "resolved" ? "ปิดคำร้องแล้ว" : "อัปเดตสถานะแล้ว" }))) return;
    const next = { ...(ticket?.id === id ? ticket : rows.find((t) => t.id === id)!), status, updatedAt: new Date().toISOString() };
    setOverride(next);
    setRows((list) => list.map((t) => (t.id === id ? next : t)));
  }

  return (
    <>
      <PageHead title="คำร้องเรียน" lede="กล่องข้อความจากผู้ใช้ เรื่องเงิน บัญชี เนื้อหา และบั๊ก" />
      <div className="adm-split">
        <Panel title="กล่องขาเข้า">
          {rows.length === 0 ? (
            <Empty>ไม่มีคำร้อง</Empty>
          ) : (
            <div className="adm-stack">
              {rows.map((t) => (
                <button key={t.id} type="button" className="adm-linkrow" onClick={() => replace({ ticket: t.id })} aria-current={ticket?.id === t.id ? "true" : undefined}>
                  <span style={{ textAlign: "left" }}>
                    <b>{t.subject}</b>
                    <div className="adm-muted">
                      {t.memberName} · {TICKET_CATEGORY_LABEL[t.category]}
                    </div>
                  </span>
                  <Badge tone={t.status === "resolved" ? "good" : t.status === "pending" ? "warn" : "info"}>{TICKET_STATUS_LABEL[t.status]}</Badge>
                </button>
              ))}
            </div>
          )}
          <Pagination page={result.page} total={result.total} query={query} />
        </Panel>
        {ticket ? (
          <Panel title={ticket.subject}>
            <p className="adm-note">
              <Link href={`/admin/members/${ticket.memberId}`}>{ticket.memberName}</Link> · {ticket.email} · {thaiStamp(ticket.createdAt)}
            </p>
            <p>{ticket.body}</p>
            {ticket.replies?.map((r, i) => (
              <div key={i} className="adm-note" style={{ borderLeft: "3px solid currentColor", paddingLeft: 10, margin: "8px 0" }}>
                <b>{r.by}</b> · {thaiStamp(r.at)}
                <div>{r.body}</div>
              </div>
            ))}
            <div className="adm-actions">
              <button type="button" className="adm-btn ghost" onClick={() => setStatus(ticket.id, "pending")}>
                รอผู้ใช้
              </button>
              <button type="button" className="adm-btn primary" onClick={() => setStatus(ticket.id, "resolved")}>
                ปิดคำร้อง
              </button>
              <button type="button" className="adm-btn ghost" onClick={() => setStatus(ticket.id, "open")}>
                เปิดใหม่
              </button>
            </div>
            <label className="adm-field" style={{ marginTop: 12 }}>
              <span>ตอบกลับ</span>
              <textarea className="adm-textarea" value={reply} onChange={(e) => setReply(e.target.value)} />
            </label>
            <div className="adm-row-end">
              <button
                type="button"
                className="adm-btn accent"
                onClick={async () => {
                  if (!reply.trim()) {
                    notify("พิมพ์ข้อความก่อนส่ง");
                    return;
                  }
                  if (await act("ticket.reply", { id: ticket.id, body: reply.trim() }, { ok: "ส่งคำตอบแล้ว", mock: "เก็บคำตอบไว้ในหน้านี้แล้ว ยังไม่ส่งถึงผู้ใช้" })) setReply("");
                }}
              >
                ส่งคำตอบ
              </button>
            </div>
          </Panel>
        ) : null}
      </div>
      {dialog}
    </>
  );
}
