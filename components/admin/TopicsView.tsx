"use client";

import { useMemo, useState } from "react";
import { Switch } from "@/components/ui/Switch";
import { Field, PageHead, Panel } from "@/components/admin/Bits";
import { usePreview } from "@/components/admin/AdminUi";
import { useAdminAction } from "@/lib/admin/client";
import { num } from "@/lib/admin/format";
import type { AdminTopic } from "@/lib/admin/types";

export function TopicsView({ topics }: { topics: AdminTopic[] }) {
  const [rows, setRows] = useState(topics);
  const [q, setQ] = useState("");
  const { notify, dialog } = usePreview();
  const act = useAdminAction(notify);
  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return rows.filter((t) => !query || `${t.name} ${t.groupTh}`.toLowerCase().includes(query));
  }, [rows, q]);
  const groups = [...new Set(filtered.map((t) => t.groupTh))];

  return (
    <>
      <PageHead title="หัวข้อ" lede="46 หัวข้อทางการ แบ่ง 8 หมวด ปิดหัวข้อแล้วรอบข่าวถัดไปจะไม่ดึงเรื่องนั้นเข้าคิว ผู้ใช้ที่ติดตามอยู่ยังเห็นในโปรไฟล์" />
      <Panel>
        <Field label="ค้นหา">
          <input className="adm-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="ชื่อหัวข้อหรือหมวด" />
        </Field>
        {groups.map((group) => (
          <section key={group} style={{ marginTop: 16 }}>
            <h2>{group}</h2>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th scope="col">หัวข้อ</th>
                    <th scope="col">ผู้ติดตาม</th>
                    <th scope="col">เปิดใช้</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered
                    .filter((t) => t.groupTh === group)
                    .map((t) => (
                      <tr key={t.id}>
                        <td>{t.name}</td>
                        <td className="adm-num">{num(t.followers)}</td>
                        <td>
                          <Switch
                            label={`${t.enabled ? "ปิด" : "เปิด"}หัวข้อ ${t.name}`}
                            on={t.enabled}
                            onChange={async (on) => {
                              if (await act("topic.update", { id: t.id, enabled: on }, { ok: on ? "เปิดหัวข้อแล้ว" : "ปิดหัวข้อแล้ว ผู้ใช้ใหม่จะไม่เห็นหัวข้อนี้" }))
                                setRows((list) => list.map((row) => (row.id === t.id ? { ...row, enabled: on } : row)));
                            }}
                          />
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </Panel>
      {dialog}
    </>
  );
}
