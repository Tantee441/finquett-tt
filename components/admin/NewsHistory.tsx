"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, Empty, Field, PageHead, Panel } from "@/components/admin/Bits";
import { NewsNav } from "@/components/admin/NewsNav";
import { num, thaiStamp } from "@/lib/admin/format";
import { CHANNEL_LABEL, NEWS_STATUS_LABEL } from "@/lib/admin/labels";
import { categoryOf } from "@/lib/admin/news-flow";
import type { NewsDesk } from "@/lib/admin/queries";

export function NewsHistory({ desk }: { desk: NewsDesk }) {
  const [categoryId, setCategoryId] = useState("all");
  const rows = useMemo(
    () =>
      desk.news
        .filter((n) => (n.status === "published" || n.status === "hidden") && (categoryId === "all" || n.categoryId === categoryId))
        .sort((a, b) => Date.parse(b.publishedAt ?? "") - Date.parse(a.publishedAt ?? "")),
    [desk.news, categoryId],
  );

  return (
    <>
      <PageHead title="ประวัติที่เผยแพร่" lede="ข่าวที่ขึ้นเว็บหรือแอปแล้ว รวมรายการที่ถูกซ่อนภายหลัง พร้อมจำนวนวิวแยกช่องทาง" />
      <NewsNav />
      <Panel>
        <Field label="หมวด">
          <select className="adm-select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="all">ทั้งหมด</option>
            {desk.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nameTh}
              </option>
            ))}
          </select>
        </Field>
        {rows.length === 0 ? (
          <Empty>ยังไม่มีข่าวในหมวดนี้</Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th scope="col">หัวข้อ</th>
                  <th scope="col">หมวด</th>
                  <th scope="col">เผยแพร่เมื่อ</th>
                  <th scope="col">ช่องทาง</th>
                  <th scope="col">เว็บ</th>
                  <th scope="col">แอป</th>
                  <th scope="col">เปิดพุช</th>
                  <th scope="col">สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((n) => (
                  <tr key={n.id}>
                    <td>
                      <Link href={`/admin/news/${n.id}`}>{n.headline || n.originalTitle}</Link>
                    </td>
                    <td>{categoryOf(desk.categories, n.categoryId)?.nameTh}</td>
                    <td className="adm-num">{n.publishedAt ? thaiStamp(n.publishedAt) : "—"}</td>
                    <td>{n.channels.map((c) => CHANNEL_LABEL[c]).join(", ")}</td>
                    <td className="adm-num">{num(n.viewsWeb)}</td>
                    <td className="adm-num">{num(n.viewsApp)}</td>
                    <td className="adm-num">{num(n.pushOpens)}</td>
                    <td>
                      <Badge tone={n.status === "hidden" ? "muted" : "good"}>{NEWS_STATUS_LABEL[n.status]}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
