"use client";

import Link from "next/link";
import { Badge, Empty, Field, PageHead, Panel } from "@/components/admin/Bits";
import { NewsNav } from "@/components/admin/NewsNav";
import { Pagination, SortHeader, useListQuery } from "@/components/admin/Pagination";
import { num, thaiStamp } from "@/lib/admin/format";
import { CHANNEL_LABEL, NEWS_STATUS_LABEL } from "@/lib/admin/labels";
import { categoryOf } from "@/lib/admin/news-flow";
import type { NewsHistoryData } from "@/lib/admin/queries";

export function NewsHistory({ data, query, sort }: { data: NewsHistoryData; query: Record<string, string>; sort: string }) {
  const { replace } = useListQuery(query);
  return (
    <>
      <PageHead title="ประวัติที่เผยแพร่" lede="ข่าวที่ขึ้นเว็บหรือแอปแล้ว รวมรายการที่ถูกซ่อนภายหลัง พร้อมจำนวนวิวแยกช่องทาง" />
      <NewsNav />
      <Panel>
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
        {data.items.length === 0 ? (
          <Empty>ยังไม่มีข่าวในหมวดนี้</Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th scope="col">หัวข้อ</th>
                  <th scope="col">หมวด</th>
                  <SortHeader label="เผยแพร่เมื่อ" field="publishedAt" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                  <th scope="col">ช่องทาง</th>
                  <th scope="col">เว็บ</th>
                  <th scope="col">แอป</th>
                  <th scope="col">เปิดพุช</th>
                  <th scope="col">สถานะ</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((n) => (
                  <tr key={n.id}>
                    <td>
                      <Link href={`/admin/news/${n.id}`}>{n.headline || n.originalTitle}</Link>
                    </td>
                    <td>{categoryOf(data.categories, n.categoryId)?.nameTh}</td>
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
        <Pagination page={data.page} total={data.total} query={query} />
      </Panel>
    </>
  );
}
