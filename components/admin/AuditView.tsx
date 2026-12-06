"use client";

import { useMemo, useState } from "react";
import { Badge, Empty, Field, PageHead, Panel } from "@/components/admin/Bits";
import { thaiStamp } from "@/lib/admin/format";
import { ROLE_LABEL } from "@/lib/admin/labels";
import type { AdminRole, AuditEvent } from "@/lib/admin/types";

export function AuditView({ events }: { events: AuditEvent[] }) {
  const [q, setQ] = useState("");
  const [role, setRole] = useState<"all" | AdminRole>("all");
  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    return events.filter((e) => {
      if (role !== "all" && e.actorRole !== role) return false;
      if (!query) return true;
      return `${e.actor} ${e.action} ${e.target} ${e.detail}`.toLowerCase().includes(query);
    });
  }, [events, q, role]);

  return (
    <>
      <PageHead title="บันทึกการทำงาน" lede="ใครทำอะไรกับสมาชิก ข่าว และค่าตั้งระบบ ชุดนี้เป็นตัวอย่างของเหตุการณ์ที่เกิดขึ้นแล้ว" />
      <Panel>
        <div className="adm-filters">
          <Field label="ค้นหา">
            <input className="adm-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="คน ทำอะไร หรือเป้าหมาย" />
          </Field>
          <Field label="บทบาท">
            <select className="adm-select" value={role} onChange={(e) => setRole(e.target.value as "all" | AdminRole)}>
              <option value="all">ทั้งหมด</option>
              <option value="super">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="support">Support</option>
              <option value="viewer">Viewer</option>
            </select>
          </Field>
        </div>
        {rows.length === 0 ? (
          <Empty>ไม่พบบันทึก</Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th scope="col">เมื่อ</th>
                  <th scope="col">ใคร</th>
                  <th scope="col">ทำอะไร</th>
                  <th scope="col">กับ</th>
                  <th scope="col">รายละเอียด</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((e) => (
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
      </Panel>
    </>
  );
}
