"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge, Empty, Field, PageHead, Pager, Panel } from "@/components/admin/Bits";
import { bkkDateKey, num, thaiStamp } from "@/lib/admin/format";
import { MEMBER_STATUS_LABEL, PLAN_LABEL, PLATFORM_LABEL } from "@/lib/admin/labels";
import type { Member, MemberStatus, Plan } from "@/lib/admin/types";

const PER = 10;

export function MembersView({ members }: { members: Member[] }) {
  const [q, setQ] = useState("");
  const [plan, setPlan] = useState<"all" | Plan>("all");
  const [status, setStatus] = useState<"all" | MemberStatus>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return members.filter((m) => {
      if (plan !== "all" && m.plan !== plan) return false;
      if (status !== "all" && m.status !== status) return false;
      const day = bkkDateKey(m.signupAt);
      if (from && day < from) return false;
      if (to && day > to) return false;
      if (!query) return true;
      return [m.name, m.email, m.phone, m.nickname].some((v) => v.toLowerCase().includes(query));
    });
  }, [members, q, plan, status, from, to]);

  const pages = Math.max(1, Math.ceil(filtered.length / PER));
  const safe = Math.min(page, pages);
  const slice = filtered.slice((safe - 1) * PER, safe * PER);

  return (
    <>
      <PageHead title="สมาชิก" lede={`${num(filtered.length)} จาก ${num(members.length)} บัญชี ค้นจากชื่อ อีเมล หรือเบอร์โทร`} />
      <Panel>
        <div className="adm-filters">
          <Field label="ค้นหา">
            <input className="adm-input" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="ชื่อ อีเมล เบอร์" />
          </Field>
          <Field label="แพ็กเกจ">
            <select className="adm-select" value={plan} onChange={(e) => { setPlan(e.target.value as "all" | Plan); setPage(1); }}>
              <option value="all">ทั้งหมด</option>
              <option value="free">Free</option>
              <option value="pro">Pro</option>
            </select>
          </Field>
          <Field label="สถานะ">
            <select className="adm-select" value={status} onChange={(e) => { setStatus(e.target.value as "all" | MemberStatus); setPage(1); }}>
              <option value="all">ทั้งหมด</option>
              <option value="active">ใช้งาน</option>
              <option value="suspended">ระงับ</option>
            </select>
          </Field>
          <Field label="สมัครตั้งแต่">
            <input className="adm-input" type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} />
          </Field>
          <Field label="ถึง">
            <input className="adm-input" type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} />
          </Field>
        </div>
        {slice.length === 0 ? (
          <Empty>ไม่พบสมาชิกตามตัวกรองนี้</Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th scope="col">ชื่อ</th>
                  <th scope="col">แพ็กเกจ</th>
                  <th scope="col">สถานะ</th>
                  <th scope="col">สมัครเมื่อ</th>
                  <th scope="col">ใช้งานล่าสุด</th>
                  <th scope="col">แพลตฟอร์ม</th>
                </tr>
              </thead>
              <tbody>
                {slice.map((m) => (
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
        <Pager page={safe} pages={pages} onPage={setPage} />
      </Panel>
    </>
  );
}
