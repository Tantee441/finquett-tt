"use client";

import { useState } from "react";
import { Badge, Field, PageHead, Panel } from "@/components/admin/Bits";
import { Pagination, SortHeader, useListQuery } from "@/components/admin/Pagination";
import { usePreview } from "@/components/admin/AdminUi";
import { useAdminAction } from "@/lib/admin/client";
import { thaiStamp } from "@/lib/admin/format";
import { PERM_LABEL, ROLE_LABEL, ROLE_ORDER } from "@/lib/admin/labels";
import type { AdminDesk } from "@/lib/admin/queries";
import type { AdminRole, AdminUser } from "@/lib/admin/types";

export function AdminsView({ data, query, sort }: { data: AdminDesk; query: Record<string, string>; sort: string }) {
  const [extra, setExtra] = useState<AdminUser[]>([]);
  const admins = [...extra, ...data.admins.items];
  const { replace } = useListQuery(query);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("support");
  const { confirm, notify, dialog } = usePreview();
  const act = useAdminAction(notify);

  return (
    <>
      <PageHead title="ผู้ดูแลระบบ" lede="สิทธิ์แยกจากสมาชิกแอป Super Admin เชิญคนได้ บทบาทที่เหลือเห็นเฉพาะงานของตัวเองตามตาราง" />
      <div className="adm-grid-2">
        <Panel title="รายชื่อ">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <SortHeader label="ชื่อ" field="name" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                  <th scope="col">บทบาท</th>
                  <th scope="col">สถานะ</th>
                  <SortHeader label="เข้าล่าสุด" field="lastSeenAt" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                </tr>
              </thead>
              <tbody>
                {admins.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <div className="adm-strong">{a.name}</div>
                      <div className="adm-muted">{a.email}</div>
                    </td>
                    <td>{ROLE_LABEL[a.role]}</td>
                    <td>
                      <Badge tone={a.status === "active" ? "good" : "warn"}>{a.status === "active" ? "ใช้งาน" : "รอรับคำเชิญ"}</Badge>
                    </td>
                    <td className="adm-num">{thaiStamp(a.lastSeenAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.admins.page} total={data.admins.total} query={query} />
        </Panel>
        <Panel title="เชิญผู้ดูแล">
          <form
            className="adm-stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim() || !email.includes("@")) {
                notify("ใส่ชื่อและอีเมลให้ครบ");
                return;
              }
              confirm({
                title: "ส่งคำเชิญ?",
                body: `${email.trim()} จะได้บทบาท ${ROLE_LABEL[role]} เมื่อเข้า /admin/login ด้วยอีเมลนี้ครั้งแรก`,
                confirmLabel: "ส่งคำเชิญ",
                run: async () => {
                  if (!(await act("admin.invite", { name: name.trim(), email: email.trim(), role }, { ok: "เพิ่มคำเชิญแล้ว" }))) return;
                  setExtra((list) => [
                    { id: `local-${list.length}`, name: name.trim(), email: email.trim(), role, status: "invited", lastSeenAt: new Date().toISOString() },
                    ...list,
                  ]);
                  setName("");
                  setEmail("");
                },
              });
            }}
          >
            <Field label="ชื่อ">
              <input className="adm-input" value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label="อีเมล">
              <input className="adm-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="บทบาท">
              <select className="adm-select" value={role} onChange={(e) => setRole(e.target.value as AdminRole)}>
                {ROLE_ORDER.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABEL[r]}
                  </option>
                ))}
              </select>
            </Field>
            <button type="submit" className="adm-btn primary">
              ส่งคำเชิญ
            </button>
          </form>
        </Panel>
      </div>
      <Panel title="ตารางสิทธิ์">
        <div className="adm-table-wrap">
          <table className="adm-table adm-matrix">
            <thead>
              <tr>
                <th scope="col">งาน</th>
                {ROLE_ORDER.map((r) => (
                  <th key={r} scope="col">
                    {ROLE_LABEL[r]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.matrix.map((row) => (
                <tr key={row.key}>
                  <th scope="row">{row.label}</th>
                  {ROLE_ORDER.map((r) => (
                    <td key={r}>
                      <Badge tone={row.levels[r] === "edit" ? "brand" : row.levels[r] === "view" ? "info" : "muted"}>{PERM_LABEL[row.levels[r]]}</Badge>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      {dialog}
    </>
  );
}
