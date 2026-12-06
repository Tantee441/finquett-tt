"use client";

import { supabaseEnabled } from "@/lib/supabase/env";
import { Badge, Empty, Field, PageHead, Panel } from "@/components/admin/Bits";
import { Pagination, SearchField, SortHeader, useListQuery } from "@/components/admin/Pagination";
import { thaiStamp } from "@/lib/admin/format";
import { ROLE_LABEL } from "@/lib/admin/labels";
import type { AdminRole, AuditEvent, PageResult } from "@/lib/admin/types";

export function AuditView({ result, query, sort }: { result: PageResult<AuditEvent>; query: Record<string, string>; sort: string }) {
  const { replace } = useListQuery(query);
  const role = (query.role ?? "all") as "all" | AdminRole;
  return (
    <>
      <PageHead title="บันทึกการทำงาน" lede={`ใครทำอะไรกับสมาชิก ข่าว และค่าตั้งระบบ${supabaseEnabled() ? "" : " ชุดนี้เป็นตัวอย่างของเหตุการณ์ที่เกิดขึ้นแล้ว"}`} />
      <Panel>
        <div className="adm-filters">
          <SearchField label="ค้นหา" value={query.q ?? ""} placeholder="คน ทำอะไร หรือเป้าหมาย" onChange={(q) => replace({ q: q || null }, true)} />
          <Field label="บทบาท">
            <select className="adm-select" value={role} onChange={(e) => replace({ role: e.target.value === "all" ? null : e.target.value }, true)}>
              <option value="all">ทั้งหมด</option>
              <option value="super">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="support">Support</option>
              <option value="viewer">Viewer</option>
            </select>
          </Field>
        </div>
        {result.items.length === 0 ? (
          <Empty>ไม่พบบันทึก</Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <SortHeader label="เมื่อ" field="at" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                  <SortHeader label="ใคร" field="actor" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                  <th scope="col">ทำอะไร</th>
                  <th scope="col">กับ</th>
                  <th scope="col">รายละเอียด</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((e) => (
                  <tr key={e.id}>
                    <td className="adm-num">{thaiStamp(e.at)}</td>
                    <td>
                      {e.actor}
                      <div>
                        <Badge tone="brand">{ROLE_LABEL[e.actorRole]}</Badge>
                      </div>
                    </td>
                    <td className="adm-strong">{e.action}</td>
                    <td>{e.target}</td>
                    <td className="adm-muted">{e.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={result.page} total={result.total} query={query} />
      </Panel>
    </>
  );
}
