"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge, Empty, PageHead, Panel } from "@/components/admin/Bits";
import { usePreview } from "@/components/admin/AdminUi";
import { thaiStamp } from "@/lib/admin/format";
import { TICKET_CATEGORY_LABEL, TICKET_STATUS_LABEL } from "@/lib/admin/labels";
import type { Ticket, TicketStatus } from "@/lib/admin/types";

export function SupportView({ tickets }: { tickets: Ticket[] }) {
  const [rows, setRows] = useState(tickets);
  const [active, setActive] = useState(tickets[0]?.id ?? "");
  const [reply, setReply] = useState("");
  const { notify, dialog } = usePreview();
  const ticket = rows.find((t) => t.id === active) ?? rows[0];

  function setStatus(id: string, status: TicketStatus) {
    setRows((list) => list.map((t) => (t.id === id ? { ...t, status, updatedAt: "2026-12-06T09:30:00.000+07:00" } : t)));
    notify(status === "resolved" ? "ปิดคำร้องในหน้านี้แล้ว" : "อัปเดตสถานะในหน้านี้แล้ว");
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
                <button key={t.id} type="button" className="adm-linkrow" onClick={() => setActive(t.id)} aria-current={ticket?.id === t.id ? "true" : undefined}>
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
        </Panel>
        {ticket ? (
          <Panel title={ticket.subject}>
            <p className="adm-note">
              <Link href={`/admin/members/${ticket.memberId}`}>{ticket.memberName}</Link> · {ticket.email} · {thaiStamp(ticket.createdAt)}
            </p>
            <p>{ticket.body}</p>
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
                onClick={() => {
                  if (!reply.trim()) {
                    notify("พิมพ์ข้อความก่อนส่ง");
                    return;
                  }
                  setReply("");
                  notify("เก็บคำตอบไว้ในหน้านี้แล้ว ยังไม่ส่งถึงผู้ใช้");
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
