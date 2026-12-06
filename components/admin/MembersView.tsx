"use client";

import Link from "next/link";
import { Badge, Empty, Field, PageHead, Panel } from "@/components/admin/Bits";
import { Pagination, SearchField, SortHeader, useListQuery } from "@/components/admin/Pagination";
import { num, thaiStamp } from "@/lib/admin/format";
import { MEMBER_STATUS_LABEL, PLAN_LABEL, PLATFORM_LABEL } from "@/lib/admin/labels";
import type { PageResult, Member, MemberStatus, Plan } from "@/lib/admin/types";

export function MembersView({ result, query, sort }: { result: PageResult<Member>; query: Record<string, string>; sort: string }) {
  const { replace } = useListQuery(query);
  const plan = (query.plan ?? "all") as "all" | Plan;
  const status = (query.status ?? "all") as "all" | MemberStatus;

  return (
    <>
      <PageHead title="สมาชิก" lede={`${num(result.total)} บัญชี ค้นจากชื่อ อีเมล หรือเบอร์โทร หน้าละ ${num(result.pageSize)} รายการ`} />
      <Panel>
        <div className="adm-filters">
          <SearchField label="ค้นหา" value={query.q ?? ""} placeholder="ชื่อ อีเมล เบอร์" onChange={(q) => replace({ q: q || null }, true)} />
          <Field label="แพ็กเกจ">
            <select className="adm-select" value={plan} onChange={(e) => replace({ plan: e.target.value === "all" ? null : e.target.value }, true)}>
              <option value="all">ทั้งหมด</option>
              <option value="free">Free</option>
              <option value="pro">Pro</option>
            </select>
          </Field>
          <Field label="สถานะ">
            <select className="adm-select" value={status} onChange={(e) => replace({ status: e.target.value === "all" ? null : e.target.value }, true)}>
              <option value="all">ทั้งหมด</option>
              <option value="active">ใช้งาน</option>
              <option value="suspended">ระงับ</option>
            </select>
          </Field>
          <Field label="สมัครตั้งแต่">
            <input className="adm-input" type="date" value={query.from ?? ""} onChange={(e) => replace({ from: e.target.value || null }, true)} />
          </Field>
          <Field label="ถึง">
            <input className="adm-input" type="date" value={query.to ?? ""} onChange={(e) => replace({ to: e.target.value || null }, true)} />
          </Field>
        </div>
        {result.items.length === 0 ? (
          <Empty>ไม่พบสมาชิกตามตัวกรองนี้</Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <SortHeader label="ชื่อ" field="name" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                  <SortHeader label="แพ็กเกจ" field="plan" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                  <th scope="col">สถานะ</th>
                  <SortHeader label="สมัครเมื่อ" field="signupAt" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                  <SortHeader label="ใช้งานล่าสุด" field="lastActiveAt" sort={sort} onSort={(value) => replace({ sort: value }, true)} />
                  <th scope="col">แพลตฟอร์ม</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <Link href={`/admin/members/${m.id}`}>{m.name}</Link>
                      <div className="adm-muted">{m.email}</div>
                    </td>
                    <td>
                      <Badge tone={m.plan === "pro" ? "pro" : "muted"}>{PLAN_LABEL[m.plan]}</Badge>
                    </td>
                    <td>
                      <Badge tone={m.status === "active" ? "good" : "bad"}>{MEMBER_STATUS_LABEL[m.status]}</Badge>
                    </td>
                    <td className="adm-num">{thaiStamp(m.signupAt)}</td>
                    <td className="adm-num">{thaiStamp(m.lastActiveAt)}</td>
                    <td>{PLATFORM_LABEL[m.platform]}</td>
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
