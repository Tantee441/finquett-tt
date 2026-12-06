"use client";

import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/Switch";
import { usePreview } from "@/components/admin/AdminUi";
import { Badge, PageHead, Panel } from "@/components/admin/Bits";
import { NewsNav } from "@/components/admin/NewsNav";
import { Pagination } from "@/components/admin/Pagination";
import { num, thaiStamp } from "@/lib/admin/format";
import { SOURCE_HEALTH_LABEL } from "@/lib/admin/labels";
import type { NewsSource, PageResult } from "@/lib/admin/types";

export function NewsSources({ result, query }: { result: PageResult<NewsSource>; query: Record<string, string> }) {
  const [sources, setSources] = useState<NewsSource[]>(result.items);
  useEffect(() => setSources(result.items), [result.items]);
  const { confirm, notify, dialog } = usePreview();

  return (
    <>
      <PageHead title="แหล่งข่าว" lede="ทุกแหล่งเผยแพร่ต่ออัตโนมัติ เปิดบังคับตรวจเมื่ออยากให้คนดูก่อน หรือบล็อกเมื่อแหล่งนั้นใช้ไม่ได้" />
      <NewsNav />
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
                      onChange={(on) => {
                        setSources((list) => list.map((row) => (row.id === s.id ? { ...row, requireReview: on } : row)));
                        notify(on ? "ข่าวใหม่จากแหล่งนี้จะรอคนตรวจ" : "ข่าวใหม่จากแหล่งนี้เข้าสล็อตเอง");
                      }}
                    />
                  </td>
                  <td>
                    {s.status === "error" ? (
                      <button type="button" className="adm-btn ghost" onClick={() => notify("สั่งดึงใหม่ในหน้านี้แล้ว ยังไม่ต่อคิวจริง")}>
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
                            run: () => {
                              setSources((list) => list.map((row) => (row.id === s.id ? { ...row, status: "ok", lastError: null } : row)));
                              notify("เลิกบล็อกในหน้านี้แล้ว");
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
                            run: () => {
                              setSources((list) => list.map((row) => (row.id === s.id ? { ...row, status: "blocked", requireReview: false, lastError: "บล็อกโดยผู้ดูแล" } : row)));
                              notify("บล็อกแหล่งนี้ในหน้านี้แล้ว");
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
