"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePreview } from "@/components/admin/AdminUi";
import { Badge, Empty, Field, PageHead, Pager, Panel } from "@/components/admin/Bits";
import { NewsNav } from "@/components/admin/NewsNav";
import { thaiStamp } from "@/lib/admin/format";
import { NEWS_STATUS_LABEL, toneForNews } from "@/lib/admin/labels";
import { categoryOf, hideItem, placeOnNextSlot, sourceOf } from "@/lib/admin/news-flow";
import type { NewsDesk } from "@/lib/admin/queries";
import type { AdminNewsItem, NewsStatus } from "@/lib/admin/types";

const PER = 8;

export function NewsList({ desk }: { desk: NewsDesk }) {
  const [rows, setRows] = useState(desk.news);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | NewsStatus>("all");
  const [categoryId, setCategoryId] = useState("all");
  const [sourceId, setSourceId] = useState("all");
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState<string[]>([]);
  const [moveTo, setMoveTo] = useState(desk.categories[0]?.id ?? "");
  const { confirm, notify, dialog } = usePreview();
  const nowMs = Date.parse(desk.now);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return rows.filter((n) => {
      if (status !== "all" && n.status !== status) return false;
      if (categoryId !== "all" && n.categoryId !== categoryId) return false;
      if (sourceId !== "all" && n.sourceId !== sourceId) return false;
      if (onlyFlagged && !n.flagged) return false;
      if (!query) return true;
      return `${n.headline} ${n.originalTitle}`.toLowerCase().includes(query);
    });
  }, [rows, q, status, categoryId, sourceId, onlyFlagged]);

  const pages = Math.max(1, Math.ceil(filtered.length / PER));
  const safe = Math.min(page, pages);
  const slice = filtered.slice((safe - 1) * PER, safe * PER);
  const selected = rows.filter((n) => picked.includes(n.id));

  function apply(ids: string[], map: (n: AdminNewsItem) => AdminNewsItem, message: string) {
    setRows((list) => list.map((n) => (ids.includes(n.id) ? map(n) : n)));
    setPicked([]);
    notify(message);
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
          <Field label="ค้นหา">
            <input className="adm-input" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="หัวข้อ" />
          </Field>
          <Field label="สถานะ">
            <select className="adm-select" value={status} onChange={(e) => { setStatus(e.target.value as "all" | NewsStatus); setPage(1); }}>
              <option value="all">ทั้งหมด</option>
              {(Object.keys(NEWS_STATUS_LABEL) as NewsStatus[]).map((s) => (
                <option key={s} value={s}>
                  {NEWS_STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="หมวด">
            <select className="adm-select" value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1); }}>
              <option value="all">ทั้งหมด</option>
              {desk.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameTh}
                </option>
              ))}
            </select>
          </Field>
          <Field label="แหล่ง">
            <select className="adm-select" value={sourceId} onChange={(e) => { setSourceId(e.target.value); setPage(1); }}>
              <option value="all">ทั้งหมด</option>
              {desk.sources.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
          <label className="adm-check">
            <input type="checkbox" checked={onlyFlagged} onChange={(e) => { setOnlyFlagged(e.target.checked); setPage(1); }} />
            เฉพาะที่ถูกปักธง
          </label>
        </div>
        {selected.length > 0 ? (
          <div className="adm-actions" style={{ marginBottom: 12 }}>
            <span className="adm-strong">เลือก {selected.length}</span>
            <button
              type="button"
              className="adm-btn ghost"
              onClick={() => confirm({ title: "ปักหมุดข่าวที่เลือก?", body: "ข่าวปักหมุดจะถูกเน้นในสล็อตของหมวด", confirmLabel: "ปักหมุด", run: () => apply(picked, (n) => ({ ...n, pinned: true }), "ปักหมุดในหน้านี้แล้ว") })}
            >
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
                  run: () => apply(ready, (n) => placeOnNextSlot(n, desk.categories, nowMs, false), "จัดเข้าสล็อตในหน้านี้แล้ว"),
                });
              }}
            >
              สล็อตถัดไป
            </button>
            <Field label="ย้ายไปหมวด">
              <select className="adm-select" value={moveTo} onChange={(e) => setMoveTo(e.target.value)} aria-label="หมวดปลายทาง">
                {desk.categories.map((c) => (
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
                    apply(
                      picked,
                      (n) => {
                        const cat = categoryOf(desk.categories, moveTo);
                        const next = { ...n, categoryId: moveTo };
                        if (cat?.requireReview && n.status !== "published" && n.status !== "hidden") return { ...next, status: "needs_review", scheduledFor: null, autoScheduled: false };
                        return next;
                      },
                      "ย้ายหมวดในหน้านี้แล้ว",
                    ),
                })
              }
            >
              ย้ายหมวด
            </button>
            <button
              type="button"
              className="adm-btn danger"
              onClick={() => confirm({ title: "ซ่อนข่าวที่เลือก?", body: "ข่าวที่เผยแพร่แล้วจะถูกดึงออกจากเว็บและแอป", confirmLabel: "ซ่อน", danger: true, run: () => apply(picked, hideItem, "ซ่อนในหน้านี้แล้ว") })}
            >
              ซ่อน
            </button>
          </div>
        ) : null}
        {slice.length === 0 ? (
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
                      checked={slice.length > 0 && slice.every((n) => picked.includes(n.id))}
                      onChange={(e) => {
                        const ids = slice.map((n) => n.id);
                        setPicked((cur) => (e.target.checked ? [...new Set([...cur, ...ids])] : cur.filter((id) => !ids.includes(id))));
                      }}
                    />
                  </th>
                  <th scope="col">หัวข้อ</th>
                  <th scope="col">หมวด</th>
                  <th scope="col">แหล่ง</th>
                  <th scope="col">สถานะ</th>
                  <th scope="col">เวลา</th>
                </tr>
              </thead>
              <tbody>
                {slice.map((n) => (
                  <tr key={n.id}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`เลือก ${n.headline || n.originalTitle}`}
                        checked={picked.includes(n.id)}
                        onChange={(e) => setPicked((cur) => (e.target.checked ? [...cur, n.id] : cur.filter((id) => id !== n.id)))}
                      />
                    </td>
                    <td>
                      <Link href={`/admin/news/${n.id}`}>{n.headline || n.originalTitle}</Link>
                      <div className="adm-muted">
                        {n.pinned ? "ปักหมุด · " : ""}
                        {n.flagged ? "ถูกปักธง · " : ""}
                        {n.status === "scheduled" || n.status === "published" ? (n.autoScheduled ? "เข้าสล็อตเอง" : "จัดเวลาเอง") : ""}
                      </div>
                    </td>
                    <td>{categoryOf(desk.categories, n.categoryId)?.nameTh}</td>
                    <td>{sourceOf(desk.sources, n.sourceId)?.name}</td>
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
        <Pager page={safe} pages={pages} onPage={setPage} />
      </Panel>
      {dialog}
    </>
  );
}
