"use client";

import { useMemo, useState } from "react";
import { Field, Kpi, PageHead, Panel } from "@/components/admin/Bits";
import { usePreview } from "@/components/admin/AdminUi";
import { useAdminAction } from "@/lib/admin/client";
import { baht, num, satang, thaiShort } from "@/lib/admin/format";
import { FEATURE_LABEL } from "@/lib/admin/labels";
import type { CostsData } from "@/lib/admin/queries";
import type { OtherCost } from "@/lib/admin/types";

export function CostsView({ data }: { data: CostsData }) {
  const month = data.now.slice(0, 7);
  const [granularity, setGranularity] = useState<"month" | string>("month");
  const [other, setOther] = useState<OtherCost[]>(data.other);
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const { notify, dialog } = usePreview();
  const act = useAdminAction(notify);
  const k = data.kpis;
  const perMau = k.mau ? satang(k.aiCostMonth / k.mau) : 0;

  const rows = useMemo(() => {
    const source = data.ai.filter((r) => (granularity === "month" ? r.date.startsWith(month) : r.date === granularity));
    const map = new Map<string, { model: string; feature: (typeof source)[number]["feature"]; requests: number; cost: number }>();
    for (const r of source) {
      const key = `${r.model}:${r.feature}`;
      const cur = map.get(key) ?? { model: r.model, feature: r.feature, requests: 0, cost: 0 };
      cur.requests += r.requests;
      cur.cost = satang(cur.cost + r.cost);
      map.set(key, cur);
    }
    return [...map.values()];
  }, [data.ai, granularity, month]);

  const otherMonth = other.filter((c) => c.month === month).reduce((s, c) => s + c.amount, 0);
  const profit = satang(k.revenueMonth - k.aiCostMonth - otherMonth);
  const maxBar = Math.max(k.revenueMonth, k.aiCostMonth, otherMonth, 1);
  const days = [...new Set(data.daily.map((d) => d.date))];

  return (
    <>
      <PageHead title="ต้นทุนและกำไร" lede="ต้นทุน AI คิดจากปริมาณสรุปข่าว ถาม AI และ Finance Wrap ต้นทุนอื่นเป็นรายการที่ทีมกรอกเอง" />
      <div className="adm-kpis">
        <Kpi label="ต้นทุน AI เดือนนี้" value={baht(k.aiCostMonth)} />
        <Kpi label="ต้นทุนอื่นเดือนนี้" value={baht(otherMonth)} />
        <Kpi label="รายได้เดือนนี้" value={baht(k.revenueMonth)} />
        <Kpi label="กำไรหลังหักต้นทุนทั้งหมด" value={baht(profit)} hint={`ต้นทุน AI ต่อผู้ใช้ที่ใช้งานใน 30 วัน ${baht(perMau)}`} />
      </div>
      <div className="adm-grid-2">
        <Panel
          title="ต้นทุน AI แยกโมเดลและฟีเจอร์"
          extra={
            <label className="adm-field" style={{ minWidth: 160 }}>
              <span>ช่วง</span>
              <select className="adm-select" value={granularity} onChange={(e) => setGranularity(e.target.value)}>
                <option value="month">ทั้งเดือนนี้</option>
                {days.map((d) => (
                  <option key={d} value={d}>
                    {thaiShort(d)}
                  </option>
                ))}
              </select>
            </label>
          }
        >
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th scope="col">โมเดล</th>
                  <th scope="col">ฟีเจอร์</th>
                  <th scope="col">คำขอ</th>
                  <th scope="col">ต้นทุน</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={`${r.model}-${r.feature}`}>
                    <td>{r.model}</td>
                    <td>{FEATURE_LABEL[r.feature]}</td>
                    <td className="adm-num">{num(r.requests)}</td>
                    <td className="adm-num">{baht(r.cost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="กำไรเดือนนี้">
          <div className="adm-bars">
            <Bar label="รายได้" value={k.revenueMonth} max={maxBar} color="#233C78" />
            <Bar label="ต้นทุน AI" value={k.aiCostMonth} max={maxBar} color="#E87B35" />
            <Bar label="ต้นทุนอื่น" value={otherMonth} max={maxBar} color="#6B768C" />
            <Bar label="กำไร" value={Math.max(profit, 0)} max={maxBar} color="#1E7A4C" />
          </div>
          <p className="adm-note">กำไร = รายได้เดือนนี้ − ต้นทุน AI − ต้นทุนอื่นที่กรอกในเดือนนี้</p>
        </Panel>
      </div>
      <Panel title="ต้นทุนอื่น">
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th scope="col">รายการ</th>
                <th scope="col">เดือน</th>
                <th scope="col">จำนวน</th>
                <th scope="col">หมายเหตุ</th>
              </tr>
            </thead>
            <tbody>
              {other.map((c) => (
                <tr key={c.id}>
                  <td>{c.label}</td>
                  <td className="adm-num">{c.month}</td>
                  <td className="adm-num">{baht(c.amount)}</td>
                  <td className="adm-muted">{c.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <form
          className="adm-filters"
          style={{ marginTop: 12 }}
          onSubmit={async (e) => {
            e.preventDefault();
            const value = Number(amount);
            if (!label.trim() || !Number.isFinite(value) || value <= 0) {
              notify("ใส่ชื่อรายการและจำนวนเงินที่มากกว่า 0");
              return;
            }
            if (!(await act("cost.add", { label: label.trim(), amount: value, month }, { ok: "เพิ่มรายการแล้ว" }))) return;
            setOther((list) => [...list, { id: `local-${list.length}`, label: label.trim(), category: "other", amount: value, month, note: "" }]);
            setLabel("");
            setAmount("");
          }}
        >
          <Field label="ชื่อรายการ">
            <input className="adm-input" value={label} onChange={(e) => setLabel(e.target.value)} />
          </Field>
          <Field label="จำนวน (บาท)">
            <input className="adm-input" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
          <button type="submit" className="adm-btn primary">
            เพิ่มรายการ
          </button>
        </form>
      </Panel>
      {dialog}
    </>
  );
}

function Bar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <div>
      <div className="adm-bar-label">
        <span>{label}</span>
        <span className="adm-num">{baht(value)}</span>
      </div>
      <div className="adm-bar" aria-hidden="true">
        <span style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} />
      </div>
    </div>
  );
}
