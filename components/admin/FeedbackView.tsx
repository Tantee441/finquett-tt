"use client";

import { supabaseEnabled } from "@/lib/supabase/env";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, Kpi, PageHead, Panel } from "@/components/admin/Bits";
import { Pagination, SortHeader, useListQuery } from "@/components/admin/Pagination";
import { LineChart } from "@/components/admin/Charts";
import { usePreview } from "@/components/admin/AdminUi";
import { useAdminAction } from "@/lib/admin/client";
import { pct, thaiShort, thaiStamp } from "@/lib/admin/format";
import { FEATURE_LABEL } from "@/lib/admin/labels";
import type { FeedbackData } from "@/lib/admin/queries";

export function FeedbackView({ data, query, sort }: { data: FeedbackData; query: Record<string, string>; sort: string }) {
  const [rows, setRows] = useState(data.items);
  const { notify, dialog } = usePreview();
  const act = useAdminAction(notify);
  const { replace } = useListQuery(query);
  useEffect(() => setRows(data.items), [data.items]);
  const totalVotes = data.up + data.down;
  const rate = totalVotes ? data.up / totalVotes : 0;
  const labels = data.daily.map((d) => thaiShort(d.date));

  return (
    <>
      <PageHead title="ความเห็นต่อ AI" lede="คะแนนถูกใจและไม่ถูกใจจากสรุปข่าว ถาม AI และ Finance Wrap" />
      <div className="adm-kpis">
        <Kpi label="อัตราถูกใจ" value={pct(rate)} hint={`${data.up} ถูกใจ · ${data.down} ไม่ถูกใจ จากทั้งหมด`} />
        <Kpi label="ยังไม่ได้อ่าน" value={String(data.unread)} />
      </div>
      <Panel title="แนวโน้มความพอใจรายวัน">
        <LineChart labels={labels} series={[{ name: "ความพอใจ", color: "#233C78", values: data.daily.map((d) => Math.round(d.satisfaction * 100)) }]} format={(n) => `${Math.round(n)}%`} />
        <p className="adm-note">{supabaseEnabled() ? "แนวโน้มรายวันจากความเห็นทั้งหมด ไม่ใช่เฉพาะตารางด้านล่าง" : "เส้นนี้เป็นแนวโน้มรายวันของชุดตัวอย่าง ไม่ใช่ค่าเฉลี่ยของตารางด้านล่างเท่านั้น"}</p>
      </Panel>
      <Panel title="รายการความเห็น">
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <SortHeader label="เมื่อ" field="createdAt" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                <th scope="col">สมาชิก</th>
                <th scope="col">คะแนน</th>
                <th scope="col">เรื่อง</th>
                <th scope="col">โมเดล</th>
                <th scope="col">สถานะ</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="adm-num">{thaiStamp(r.createdAt)}</td>
                  <td>
                    <Link href={`/admin/members/${r.memberId}`}>{r.memberName}</Link>
                  </td>
                  <td>
                    <Badge tone={r.vote === "up" ? "good" : "bad"}>{r.vote === "up" ? "ถูกใจ" : "ไม่ถูกใจ"}</Badge>
                    <div className="adm-muted">{FEATURE_LABEL[r.target]}</div>
                  </td>
                  <td>
                    {r.newsId ? <Link href={`/admin/news/${r.newsId}`}>{r.relatedTitle}</Link> : r.relatedTitle}
                    {r.comment ? <div className="adm-muted">{r.comment}</div> : null}
                    {r.question ? <div className="adm-muted">คำถาม: {r.question}</div> : null}
                  </td>
                  <td>{r.model}</td>
                  <td>
                    {r.reviewed ? (
                      <Badge tone="good">อ่านแล้ว</Badge>
                    ) : (
                      <button
                        type="button"
                        className="adm-btn ghost"
                        onClick={async () => {
                          if (await act("feedback.reviewed", { id: r.id }, { ok: "ทำเครื่องหมายว่าอ่านแล้ว" }))
                            setRows((list) => list.map((row) => (row.id === r.id ? { ...row, reviewed: true } : row)));
                        }}
                      >
                        ทำเครื่องหมายว่าอ่านแล้ว
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={data.page} total={data.total} query={query} />
      </Panel>
      {dialog}
    </>
  );
}
