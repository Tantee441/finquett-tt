"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePreview } from "@/components/admin/AdminUi";
import { useAdminAction } from "@/lib/admin/client";
import { Badge, Empty, Field, PageHead, Panel } from "@/components/admin/Bits";
import { NewsNav } from "@/components/admin/NewsNav";
import { Pagination, SearchField, SortHeader, useListQuery } from "@/components/admin/Pagination";
import { thaiStamp } from "@/lib/admin/format";
import { NEWS_STATUS_LABEL, toneForNews } from "@/lib/admin/labels";
import { categoryOf, hideItem, placeOnNextSlot, sourceOf } from "@/lib/admin/news-flow";
import type { NewsListData } from "@/lib/admin/queries";
import type { AdminNewsItem, NewsStatus } from "@/lib/admin/types";

export function NewsList({ data, query, sort }: { data: NewsListData; query: Record<string, string>; sort: string }) {
  const [rows, setRows] = useState(data.items);
  const [picked, setPicked] = useState<string[]>([]);
  const [moveTo, setMoveTo] = useState(data.categories[0]?.id ?? "");
  const { confirm, notify, dialog } = usePreview();
  const { replace } = useListQuery(query);
  const nowMs = Date.parse(data.now);

  useEffect(() => {
    setRows(data.items);
    setPicked([]);
  }, [data.items]);

  const selected = rows.filter((n) => picked.includes(n.id));

  const act = useAdminAction(notify);

  async function apply(ids: string[], map: (n: AdminNewsItem) => AdminNewsItem, message: string, label = message) {
    const next = rows.filter((n) => ids.includes(n.id)).map(map);
    const items = next.map((n) => ({
      id: n.id,
      patch: { categoryId: n.categoryId, status: n.status, scheduledFor: n.scheduledFor, autoScheduled: n.autoScheduled, pinned: n.pinned, summaryError: n.summaryError },
    }));
    if (!(await act("news.updateMany", { items, label }, { ok: message }))) return;
    const byId = new Map(next.map((n) => [n.id, n]));
    setRows((list) => list.map((n) => byId.get(n.id) ?? n));
    setPicked([]);
  }

  function canSchedule(n: AdminNewsItem) {
    return n.status !== "fetched" && n.status !== "summary_failed" && Boolean(n.summary || n.headline);
  }

  return (
    <>
      <PageHead title="รายการข่าวทั้งหมด" lede="ใช้เมื่อต้องเข้าไปแก้ ปักหมุด ย้ายหมวด เลื่อนสล็อต หรือซ่อน ข่าวที่ไม่ได้เปิดบังคับตรวจจะเข้าสล็อตเองอยู่แล้ว" />
      <NewsNav />
      <Panel>
        <div className="adm-filters">
          <SearchField label="ค้นหา" value={query.q ?? ""} placeholder="หัวข้อ" onChange={(q) => replace({ q: q || null }, true)} />
          <Field label="สถานะ">
            <select className="adm-select" value={query.status ?? "all"} onChange={(e) => replace({ status: e.target.value === "all" ? null : e.target.value }, true)}>
              <option value="all">ทั้งหมด</option>
              {(Object.keys(NEWS_STATUS_LABEL) as NewsStatus[]).map((s) => (
                <option key={s} value={s}>
                  {NEWS_STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="หมวด">
            <select className="adm-select" value={query.categoryId ?? "all"} onChange={(e) => replace({ categoryId: e.target.value === "all" ? null : e.target.value }, true)}>
              <option value="all">ทั้งหมด</option>
              {data.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameTh}
                </option>
              ))}
            </select>
          </Field>
          <Field label="แหล่ง">
            <select className="adm-select" value={query.sourceId ?? "all"} onChange={(e) => replace({ sourceId: e.target.value === "all" ? null : e.target.value }, true)}>
              <option value="all">ทั้งหมด</option>
              {data.sources.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
          <label className="adm-check">
            <input type="checkbox" checked={query.flagged === "1"} onChange={(e) => replace({ flagged: e.target.checked ? "1" : null }, true)} />
            เฉพาะที่ถูกปักธง
          </label>
        </div>
        {selected.length > 0 ? (
          <div className="adm-actions" style={{ marginBottom: 12 }}>
            <span className="adm-strong">เลือก {selected.length}</span>
            <button type="button" className="adm-btn ghost" onClick={() => confirm({ title: "ปักหมุดข่าวที่เลือก?", body: "ข่าวปักหมุดจะถูกเน้นในสล็อตของหมวด", confirmLabel: "ปักหมุด", run: () => apply(picked, (n) => ({ ...n, pinned: true }), "ปักหมุดแล้ว") })}>
              ปักหมุด
            </button>
            <button
              type="button"
              className="adm-btn ghost"
              onClick={() => {
                const ready = selected.filter(canSchedule).map((n) => n.id);
                confirm({
                  title: "เลื่อนเข้าสล็อตถัดไป?",
                  body: ready.length ? `จัด ${ready.length} ข่าวเข้าสล็อตถัดไปของหมวด ข้ามข่าวที่ยังไม่มีสรุป` : "ข่าวที่เลือกยังไม่มีสรุป จึงยังเข้าสล็อตไม่ได้",
                  confirmLabel: "จัดสล็อต",
                  run: () => apply(ready, (n) => placeOnNextSlot(n, data.categories, Date.now(), false), "จัดเข้าสล็อตแล้ว"),
                });
              }}
            >
              สล็อตถัดไป
            </button>
            <Field label="ย้ายไปหมวด">
              <select className="adm-select" value={moveTo} onChange={(e) => setMoveTo(e.target.value)} aria-label="หมวดปลายทาง">
                {data.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameTh}
                  </option>
                ))}
              </select>
            </Field>
            <button
              type="button"
              className="adm-btn ghost"
              onClick={() =>
                confirm({
                  title: "ย้ายหมวด?",
                  body: "ถ้าหมวดปลายทางบังคับตรวจ ข่าวที่ยังไม่เผยแพร่จะถูกพักไว้",
                  confirmLabel: "ย้าย",
                  run: () =>
                    apply(picked, (n) => {
                      const cat = categoryOf(data.categories, moveTo);
                      const next = { ...n, categoryId: moveTo };
                      if (cat?.requireReview && n.status !== "published" && n.status !== "hidden") return { ...next, status: "needs_review", scheduledFor: null, autoScheduled: false };
                      return next;
                    }, "ย้ายหมวดแล้ว"),
                })
              }
            >
              ย้ายหมวด
            </button>
            <button type="button" className="adm-btn danger" onClick={() => confirm({ title: "ซ่อนข่าวที่เลือก?", body: "ข่าวที่เผยแพร่แล้วจะถูกดึงออกจากเว็บและแอป", confirmLabel: "ซ่อน", danger: true, run: () => apply(picked, hideItem, "ซ่อนแล้ว") })}>
              ซ่อน
            </button>
          </div>
        ) : null}
        {rows.length === 0 ? (
          <Empty>ไม่พบข่าวตามตัวกรอง</Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th scope="col">
                    <input
                      type="checkbox"
                      aria-label="เลือกข่าวในหน้านี้"
                      checked={rows.length > 0 && rows.every((n) => picked.includes(n.id))}
                      onChange={(e) => setPicked(e.target.checked ? rows.map((n) => n.id) : [])}
                    />
                  </th>
                  <SortHeader label="หัวข้อ" field="headline" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                  <th scope="col">หมวด</th>
                  <th scope="col">แหล่ง</th>
                  <SortHeader label="สถานะ" field="status" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                  <SortHeader label="เวลา" field="fetchedAt" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                </tr>
              </thead>
              <tbody>
                {rows.map((n) => (
                  <tr key={n.id}>
                    <td>
                      <input type="checkbox" aria-label={`เลือก ${n.headline || n.originalTitle}`} checked={picked.includes(n.id)} onChange={(e) => setPicked((cur) => (e.target.checked ? [...cur, n.id] : cur.filter((id) => id !== n.id)))} />
                    </td>
                    <td>
                      <Link href={`/admin/news/${n.id}`}>{n.headline || n.originalTitle}</Link>
                      <div className="adm-muted">
                        {n.pinned ? "ปักหมุด · " : ""}
                        {n.flagged ? "ถูกปักธง · " : ""}
                        {n.status === "scheduled" || n.status === "published" ? (n.autoScheduled ? "เข้าสล็อตเอง" : "จัดเวลาเอง") : ""}
                      </div>
                    </td>
                    <td>{categoryOf(data.categories, n.categoryId)?.nameTh}</td>
                    <td>{sourceOf(data.sources, n.sourceId)?.name}</td>
                    <td>
                      <Badge tone={toneForNews(n.status)}>{NEWS_STATUS_LABEL[n.status]}</Badge>
                    </td>
                    <td className="adm-num">{thaiStamp(n.scheduledFor ?? n.publishedAt ?? n.fetchedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={data.page} total={data.total} query={query} />
      </Panel>
      {dialog}
    </>
  );
}
