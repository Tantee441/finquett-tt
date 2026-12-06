"use client";

import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/Switch";
import { usePreview } from "@/components/admin/AdminUi";
import { useAdminAction } from "@/lib/admin/client";
import { Badge, Field, PageHead, Panel } from "@/components/admin/Bits";
import { NewsNav } from "@/components/admin/NewsNav";
import { Pagination } from "@/components/admin/Pagination";
import { num, thaiStamp } from "@/lib/admin/format";
import { SOURCE_HEALTH_LABEL } from "@/lib/admin/labels";
import type { NewsSource, PageResult } from "@/lib/admin/types";

export function NewsSources({ result, categories, query }: { result: PageResult<NewsSource>; categories: { id: string; nameTh: string }[]; query: Record<string, string> }) {
  const [form, setForm] = useState({ name: "", feedUrl: "", lang: "th", categoryId: categories[0]?.id ?? "" });
  const [sources, setSources] = useState<NewsSource[]>(result.items);
  useEffect(() => setSources(result.items), [result.items]);
  const { confirm, notify, dialog } = usePreview();
  const act = useAdminAction(notify);

  return (
    <>
      <PageHead title="แหล่งข่าว" lede="ทุกแหล่งเผยแพร่ต่ออัตโนมัติ เปิดบังคับตรวจเมื่ออยากให้คนดูก่อน หรือบล็อกเมื่อแหล่งนั้นใช้ไม่ได้" />
      <NewsNav />
      <Panel title="เพิ่มแหล่งข่าว (RSS/Atom)">
        <form
          className="adm-filters"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await act("source.add", form, { ok: "เพิ่มแหล่งแล้ว รอบดึงถัดไปจะรับข่าวจากแหล่งนี้" })) setForm({ ...form, name: "", feedUrl: "" });
          }}
        >
          <Field label="ชื่อแหล่ง">
            <input className="adm-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="ลิงก์ฟีด">
            <input className="adm-input" type="url" placeholder="https://…/rss" value={form.feedUrl} onChange={(e) => setForm({ ...form, feedUrl: e.target.value })} />
          </Field>
          <Field label="ภาษา">
            <select className="adm-select" value={form.lang} onChange={(e) => setForm({ ...form, lang: e.target.value })}>
              <option value="th">ไทย</option>
              <option value="en">อังกฤษ</option>
            </select>
          </Field>
          <Field label="หมวดตั้งต้น">
            <select className="adm-select" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameTh}
                </option>
              ))}
            </select>
          </Field>
          <button type="submit" className="adm-btn primary">
            เพิ่มแหล่ง
          </button>
        </form>
      </Panel>
      <Panel>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th scope="col">แหล่ง</th>
                <th scope="col">สถานะ</th>
                <th scope="col">ดึงล่าสุด</th>
                <th scope="col">วันนี้</th>
                <th scope="col">บังคับตรวจ</th>
                <th scope="col">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {sources.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="adm-strong">{s.name}</div>
                    <div className="adm-muted">
                      {s.kind}
                      {s.lastError ? ` · ${s.lastError}` : ""}
                    </div>
                  </td>
                  <td>
                    <Badge tone={s.status === "ok" ? "good" : s.status === "error" ? "bad" : "muted"}>{SOURCE_HEALTH_LABEL[s.status]}</Badge>
                  </td>
                  <td className="adm-num">{thaiStamp(s.lastFetchAt)}</td>
                  <td className="adm-num">{num(s.fetchedToday)}</td>
                  <td>
                    <Switch
                      label={`บังคับตรวจแหล่ง ${s.name}`}
                      on={s.requireReview}
                      disabled={s.status === "blocked"}
                      onChange={async (on) => {
                        if (await act("source.update", { id: s.id, requireReview: on }, { ok: on ? "ข่าวใหม่จากแหล่งนี้จะรอคนตรวจ" : "ข่าวใหม่จากแหล่งนี้เข้าสล็อตเอง" }))
                          setSources((list) => list.map((row) => (row.id === s.id ? { ...row, requireReview: on } : row)));
                      }}
                    />
                  </td>
                  <td>
                    {s.status === "error" ? (
                      <button type="button" className="adm-btn ghost" onClick={() => void act("source.refetch", { id: s.id }, { ok: "สั่งดึงใหม่แล้ว" })}>
                        ดึงใหม่
                      </button>
                    ) : null}
                    {s.status === "blocked" ? (
                      <button
                        type="button"
                        className="adm-btn ghost"
                        onClick={() =>
                          confirm({
                            title: `เลิกบล็อก ${s.name}?`,
                            body: "รอบดึงถัดไปจะรับข่าวจากแหล่งนี้อีกครั้ง และเข้าสล็อตอัตโนมัติ",
                            confirmLabel: "เลิกบล็อก",
                            run: async () => {
                              if (await act("source.update", { id: s.id, status: "ok" }, { ok: "เลิกบล็อกแล้ว" }))
                                setSources((list) => list.map((row) => (row.id === s.id ? { ...row, status: "ok", lastError: null } : row)));
                            },
                          })
                        }
                      >
                        เลิกบล็อก
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="adm-btn danger"
                        onClick={() =>
                          confirm({
                            title: `บล็อก ${s.name}?`,
                            body: "ระบบจะหยุดดึงข่าวจากแหล่งนี้ ข่าวที่อยู่ในสล็อตแล้วไม่ถูกดึงย้อนหลัง",
                            confirmLabel: "บล็อก",
                            danger: true,
                            run: async () => {
                              if (await act("source.update", { id: s.id, status: "blocked" }, { ok: "บล็อกแหล่งนี้แล้ว" }))
                                setSources((list) => list.map((row) => (row.id === s.id ? { ...row, status: "blocked", requireReview: false, lastError: "บล็อกโดยผู้ดูแล" } : row)));
                            },
                          })
                        }
                      >
                        บล็อก
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={result.page} total={result.total} query={query} />
      </Panel>
      {dialog}
    </>
  );
}
