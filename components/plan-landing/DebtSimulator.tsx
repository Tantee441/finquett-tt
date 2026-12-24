"use client";

import { useMemo, useState } from "react";
import { baht, payoff, spanMonths, whenMonths } from "@/lib/plan-landing/finance-demo";

const DEBT = 120000;
const RATE = 0.16 / 12;
const MIN = 4000;

export function DebtSimulator() {
  const [extra, setExtra] = useState(1000);
  const base = useMemo(() => payoff(DEBT, RATE, MIN), []);
  const result = useMemo(() => payoff(DEBT, RATE, MIN + extra), [extra]);

  const saved = base.n - result.n;
  const less = base.interest - result.interest;
  const gain = extra ? `หมดเร็วขึ้น ${spanMonths(saved)} (ราว ${whenMonths(result.n)}) และประหยัดดอกเบี้ย ${baht(less)}` : `ผ่อนขั้นต่ำอย่างเดียว หนี้หมดราว ${whenMonths(result.n)}`;

  return (
    <div className="simbox">
      <label htmlFor="pl-extra">
        เงินโปะเพิ่มต่อเดือน <output htmlFor="pl-extra">{baht(extra)}</output>
      </label>
      <input type="range" id="pl-extra" min={0} max={10000} step={500} value={extra} onChange={(e) => setExtra(Number(e.target.value))} />
      <div className="out">
        <div>
          <small>หนี้หมดใน</small>
          <strong>{spanMonths(result.n)}</strong>
        </div>
        <div>
          <small>ดอกเบี้ยรวม</small>
          <strong>{baht(result.interest)}</strong>
        </div>
      </div>
      <p className="gain">{gain}</p>
      <div className="bars" aria-hidden="true">
        <div className="row">
          <span>ผ่อนขั้นต่ำอย่างเดียว</span>
          <span>{spanMonths(base.n)}</span>
        </div>
        <div className="track">
          <span style={{ width: "100%", background: "var(--claret)" }} />
        </div>
        <div className="row">
          <span>ผ่อน + โปะเพิ่ม</span>
          <span>{spanMonths(result.n)}</span>
        </div>
        <div className="track">
          <span style={{ width: `${((result.n / base.n) * 100).toFixed(1)}%` }} />
        </div>
      </div>
      <p className="note">ตัวอย่าง: หนี้บัตรกดเงินสด 120,000 บาท ดอกเบี้ย 16% ต่อปี ผ่อนขั้นต่ำเดือนละ 4,000 บาท คิดดอกเบี้ยลดต้นลดดอกรายเดือน</p>
    </div>
  );
}
