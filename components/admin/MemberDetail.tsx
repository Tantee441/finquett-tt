"use client";

import Link from "next/link";
import { useState } from "react";
import { usePreview } from "@/components/admin/AdminUi";
import { Badge, PageHead, Panel } from "@/components/admin/Bits";
import { Pagination } from "@/components/admin/Pagination";
import { baht, thaiStamp } from "@/lib/admin/format";
import { CYCLE_LABEL, FEATURE_LABEL, MEMBER_STATUS_LABEL, METHOD_LABEL, PAYMENT_STATUS_LABEL, PLAN_LABEL, PLATFORM_LABEL, SUB_STATUS_LABEL } from "@/lib/admin/labels";
import type { Member, MemberDetail as Detail } from "@/lib/admin/types";

export function MemberDetail({ detail, query }: { detail: Detail; query: Record<string, string> }) {
  const [member, setMember] = useState<Member>(detail.member);
  const [notes, setNotes] = useState(member.notes);
  const { confirm, notify, dialog } = usePreview();

  function patch(next: Partial<Member>, message: string) {
    setMember((m) => ({ ...m, ...next }));
    notify(message);
  }

  return (
    <>
      <PageHead title={member.name} lede={`${member.email} · ${member.phone}`}>
        <Link className="adm-btn ghost" href="/admin/members">
          กลับรายชื่อ
        </Link>
      </PageHead>
      <div className="adm-grid-2">
        <Panel title="โปรไฟล์">
          <p>
            <Badge tone={member.plan === "pro" ? "pro" : "muted"}>{PLAN_LABEL[member.plan]}</Badge>{" "}
            <Badge tone={member.status === "active" ? "good" : "bad"}>{MEMBER_STATUS_LABEL[member.status]}</Badge>{" "}
            <Badge tone="info">{PLATFORM_LABEL[member.platform]}</Badge>
          </p>
          <p className="adm-note">ชื่อเล่น {member.nickname} · สมัคร {thaiStamp(member.signupAt)} · ใช้งานล่าสุด {thaiStamp(member.lastActiveAt)}</p>
          <p className="adm-note">
            รอบบิล {member.billingCycle ? CYCLE_LABEL[member.billingCycle] : "—"}
            {member.renewalAt ? ` · ต่ออายุ ${thaiStamp(member.renewalAt)}` : ""}
            {member.trialEndsAt ? ` · ทดลองถึง ${thaiStamp(member.trialEndsAt)}` : ""}
          </p>
          <div className="adm-actions" style={{ marginTop: 12 }}>
            <button
              type="button"
              className="adm-btn danger"
              onClick={() =>
                confirm({
                  title: member.status === "suspended" ? "ยกเลิกการระงับ?" : "ระงับบัญชีนี้?",
                  body: member.status === "suspended" ? `${member.name} จะกลับมาใช้งานแอปได้` : `${member.name} จะเข้าแอปไม่ได้จนกว่าจะยกเลิกการระงับ`,
                  confirmLabel: member.status === "suspended" ? "ยกเลิกการระงับ" : "ระงับ",
                  danger: member.status !== "suspended",
                  run: () => patch({ status: member.status === "suspended" ? "active" : "suspended" }, "อัปเดตสถานะในหน้านี้แล้ว"),
                })
              }
            >
              {member.status === "suspended" ? "ยกเลิกการระงับ" : "ระงับบัญชี"}
            </button>
            {member.plan === "free" ? (
              <button
                type="button"
                className="adm-btn accent"
                onClick={() =>
                  confirm({
                    title: "ให้สิทธิ์ Pro?",
                    body: `ตั้ง ${member.name} เป็น Pro รายเดือน 99 บาท ต่ออายุอีก 30 วันจากวันนี้ในตัวอย่าง`,
                    confirmLabel: "ให้สิทธิ์ Pro",
                    run: () =>
                      patch(
                        { plan: "pro", billingCycle: "monthly", renewalAt: new Date(Date.parse("2026-12-06T09:30:00+07:00") + 30 * 86400000).toISOString(), trialEndsAt: null },
                        "ให้สิทธิ์ Pro ในหน้านี้แล้ว",
                      ),
                  })
                }
              >
                ให้สิทธิ์ Pro
              </button>
            ) : (
              <button
                type="button"
                className="adm-btn primary"
                onClick={() =>
                  confirm({
                    title: "ขยาย Pro อีก 30 วัน?",
                    body: "เลื่อนวันต่ออายุออกไป 30 วันในหน้านี้เท่านั้น",
                    confirmLabel: "ขยาย",
                    run: () => {
                      const base = Date.parse(member.renewalAt ?? "2026-12-06T09:30:00+07:00");
                      patch({ renewalAt: new Date(base + 30 * 86400000).toISOString() }, "ขยายวันต่ออายุในหน้านี้แล้ว");
                    },
                  })
                }
              >
                ขยาย Pro
              </button>
            )}
            <button
              type="button"
              className="adm-btn ghost"
              onClick={() =>
                confirm({
                  title: "รีเซ็ตการเข้าสู่ระบบ?",
                  body: `จะส่งขั้นตอนยืนยันตัวตนไปที่ ${member.email} เมื่อต่อระบบจริง`,
                  confirmLabel: "ส่งขั้นตอนรีเซ็ต",
                  run: () => notify("บันทึกคำสั่งรีเซ็ตในหน้านี้แล้ว"),
                })
              }
            >
              รีเซ็ตการเข้าใช้
            </button>
          </div>
        </Panel>
        <Panel title="หัวข้อที่ติดตาม">
          <div className="adm-checks">
            {member.topics.map((t) => (
              <span key={t} className="adm-check on">
                {t}
              </span>
            ))}
          </div>
        </Panel>
      </div>
      <div className="adm-grid-2" style={{ marginTop: 12 }}>
        <Panel title="ประวัติแพ็กเกจ">
          {detail.subscriptions.total === 0 ? (
            <p className="adm-note">ยังไม่เคยเป็น Pro</p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th scope="col">สถานะ</th>
                    <th scope="col">รอบ</th>
                    <th scope="col">เริ่ม</th>
                    <th scope="col">จบ</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.subscriptions.items.map((s) => (
                    <tr key={s.id}>
                      <td>{SUB_STATUS_LABEL[s.status]}</td>
                      <td>
                        {CYCLE_LABEL[s.cycle]} · {baht(s.amount)}
                      </td>
                      <td className="adm-num">{thaiStamp(s.startedAt)}</td>
                      <td className="adm-num">{s.endedAt ? thaiStamp(s.endedAt) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination page={detail.subscriptions.page} total={detail.subscriptions.total} query={query} pageParam="subPage" />
        </Panel>
        <Panel title="การใช้ AI">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th scope="col">ฟีเจอร์</th>
                  <th scope="col">ครั้ง</th>
                  <th scope="col">ต้นทุน</th>
                </tr>
              </thead>
              <tbody>
                {detail.aiUsage.map((u) => (
                  <tr key={u.feature}>
                    <td>{FEATURE_LABEL[u.feature]}</td>
                    <td className="adm-num">{u.requests}</td>
                    <td className="adm-num">{baht(u.cost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
      <div className="adm-grid-2" style={{ marginTop: 12 }}>
        <Panel title="การชำระเงิน">
          {detail.payments.total === 0 ? (
            <p className="adm-note">ยังไม่มีการชำระเงิน</p>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th scope="col">เมื่อ</th>
                    <th scope="col">สถานะ</th>
                    <th scope="col">ช่องทาง</th>
                    <th scope="col">จำนวน</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.payments.items.map((p) => (
                    <tr key={p.id}>
                      <td className="adm-num">{thaiStamp(p.paidAt)}</td>
                      <td>
                        <Badge tone={p.status === "success" ? "good" : p.status === "failed" ? "bad" : "warn"}>{PAYMENT_STATUS_LABEL[p.status]}</Badge>
                      </td>
                      <td>{METHOD_LABEL[p.method]}</td>
                      <td className="adm-num">{baht(p.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination page={detail.payments.page} total={detail.payments.total} query={query} pageParam="payPage" />
        </Panel>
        <Panel title="ความเห็นที่ให้กับ AI">
          {detail.feedback.total === 0 ? (
            <p className="adm-note">ยังไม่มีความเห็น</p>
          ) : (
            <div className="adm-stack">
              {detail.feedback.items.map((f) => (
                <article key={f.id}>
                  <Badge tone={f.vote === "up" ? "good" : "bad"}>{f.vote === "up" ? "ถูกใจ" : "ไม่ถูกใจ"}</Badge>
                  <p className="adm-strong" style={{ margin: "6px 0 0" }}>
                    {f.relatedTitle}
                  </p>
                  {f.comment ? <p className="adm-note">{f.comment}</p> : null}
                </article>
              ))}
            </div>
          )}
          <Pagination page={detail.feedback.page} total={detail.feedback.total} query={query} pageParam="fbPage" />
        </Panel>
      </div>
      <Panel title="โน้ตของผู้ดูแล" className="">
        <textarea className="adm-textarea" value={notes} onChange={(e) => setNotes(e.target.value)} aria-label="โน้ตของผู้ดูแล" />
        <div className="adm-row-end">
          <button type="button" className="adm-btn primary" onClick={() => patch({ notes }, "เก็บโน้ตไว้ในหน้านี้แล้ว")}>
            บันทึกโน้ต
          </button>
        </div>
      </Panel>
      {dialog}
    </>
  );
}
