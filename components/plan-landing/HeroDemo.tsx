"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { BILLS, DAYS, GOAL, buildDays, dstr, fmt, notifyFor } from "@/lib/plan-landing/finance-demo";

const Scene3D = dynamic(() => import("./Scene3D").then((m) => m.Scene3D), { ssr: false });

const AXIS_DAYS = [0, 6, 12, 18, 24, 29];

export function HeroDemo() {
  const days = useMemo(() => buildDays(), []);
  const [day, setDay] = useState(12);
  const [playing, setPlaying] = useState(false);
  const [no3d, setNo3d] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);
  const [chartW, setChartW] = useState(600);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setDay((d) => {
        if (d >= DAYS - 1) {
          setPlaying(false);
          return d;
        }
        return d + 1;
      });
    }, 750);
    return () => clearInterval(id);
  }, [playing]);

  useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setChartW(el.clientWidth || 600));
    ro.observe(el);
    setChartW(el.clientWidth || 600);
    return () => ro.disconnect();
  }, []);

  const s = days[day];
  const t = Math.pow(day / (DAYS - 1), 1.6);
  const sky = mixHex("CFDDF5", "22376B", t);
  const night = t > 0.45;

  const chart = useMemo(() => buildChartPaths(days, chartW, day), [days, chartW, day]);

  return (
    <header className="hero" id="pl-top">
      <div className="herotop">
        {no3d ? (
          <div className="scene no3d" style={{ "--sky": sky } as React.CSSProperties} />
        ) : (
          <div style={{ "--sky": sky } as React.CSSProperties} className={night ? "night" : undefined}>
            <Scene3D days={days} day={day} onFallback={() => setNo3d(true)} />
          </div>
        )}
        <div className="band herocopy">
          <div className="wrap">
            <div className="copy">
              <p className="eyebrow">แอปวางแผนการเงินส่วนบุคคลจาก FINQUETT</p>
              <h1>ไม่ต้องลุ้นทุกสิ้นเดือน ว่าเงินจะพอไหม</h1>
              <p className="lead" style={{ marginTop: 16 }}>
                ตั้งแต่วันที่เงินเดือนเข้า FINQUETT บอกคุณว่าใช้ได้วันละเท่าไร บิลไหนใกล้ครบกำหนด และเงินออมกับหนี้ไปถึงไหนแล้ว ทั้งหมดในหน้าเดียว
              </p>
              <div className="cta">
                <a className="btn" href="#pricing">
                  เริ่มวางแผนฟรี
                </a>
                <a className="btn ghost" href="#features">
                  ดูว่าทำอะไรได้บ้าง
                </a>
              </div>
              <ul className="trust">
                <li>ใช้ฟรีตลอด</li>
                <li>ไม่ต้องผูกบัญชีธนาคาร</li>
                <li>เร็วๆ นี้บน iOS และ Android</li>
              </ul>
              <p className="slogan" style={{ margin: "22px 0 0" }}>
                วางแผนวันนี้ เลือกได้มากกว่า
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="band herobot">
        <div className="wrap">
          <div className="stats" aria-live="polite">
            <div>
              <small>เหลือใช้ถึงวันเงินเข้า</small>
              <b>{fmt(Math.max(0, s.free))} ฿</b>
            </div>
            <div>
              <small>บิลค้างจ่าย</small>
              <b>{s.due.length} รายการ</b>
            </div>
            <div>
              <small>เงินออมเทียบแผน</small>
              <b>{Math.round((s.save / GOAL) * 100)}%</b>
            </div>
            <div>
              <small>หนี้คงเหลือ</small>
              <b>{fmt(s.debt)} ฿</b>
            </div>
          </div>
          <div className="ctrl">
            <div className="ctl">
              <div className="now">
                <button
                  className="play"
                  type="button"
                  aria-label={playing ? "หยุด" : "เล่นทั้งรอบ"}
                  onClick={() => {
                    if (playing) return setPlaying(false);
                    if (day >= DAYS - 1) setDay(0);
                    setPlaying(true);
                  }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                    {playing ? (
                      <path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor" />
                    ) : (
                      <path d="M7 4l13 8-13 8z" fill="currentColor" />
                    )}
                  </svg>
                </button>
                <div>
                  <div className="date">{dstr(day)}</div>
                  <div className="cycle">ลองเลื่อนวันในรอบเงินเดือน แล้วดูแอปเปลี่ยนตาม</div>
                </div>
              </div>
              <div className="toast">
                <span className="bell" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                    <path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6" />
                    <path d="M10 19a2 2 0 0 0 4 0" />
                  </svg>
                </span>
                <div>
                  <small>แจ้งเตือนจาก FINQUETT</small>
                  <p className="status" aria-live="polite">
                    {notifyFor(day, days)}
                  </p>
                </div>
              </div>
            </div>
            <div className="chart" ref={chartRef}>
              <svg viewBox={`0 0 ${chartW} 120`} aria-hidden="true">
                <path d={chart.area} fill="#233C78" fillOpacity={0.14} />
                <path d={chart.line} fill="none" stroke="#233C78" strokeWidth={2} />
                {chart.bills.map((b, i) => (
                  <circle key={i} cx={b.x} cy={b.y} r={4} fill="#E87B35" />
                ))}
                <text x={chart.labelX} y={24} style={{ font: "600 13px Inter,'Noto Sans Thai',sans-serif" }} fill="currentColor">
                  ยอดในบัญชีใช้จ่าย
                </text>
                <text x={chart.hintX} y={chart.hintY} textAnchor="middle" style={{ font: "600 13px Inter,'Noto Sans Thai',sans-serif" }} fill="#B4561A">
                  จุดส้ม = วันครบกำหนดบิล
                </text>
                <line x1={chart.curX} x2={chart.curX} y1={20} y2={78} stroke="#E87B35" strokeDasharray="3 3" />
              </svg>
              <label htmlFor="pl-day" className="fq-sr" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
                เลือกวันในรอบเงินเดือน
              </label>
              <input
                type="range"
                id="pl-day"
                min={0}
                max={DAYS - 1}
                step={1}
                value={day}
                onChange={(e) => {
                  setPlaying(false);
                  setDay(Number(e.target.value));
                }}
              />
              <div className="axis">
                {AXIS_DAYS.map((d) => (
                  <span key={d}>{dstr(d)}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function mixHex(a: string, b: string, k: number): string {
  const c = [0, 2, 4].map((i) => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, "0"));
  return `#${c.join("")}`;
}

function buildChartPaths(days: ReturnType<typeof buildDays>, W: number, curDay: number) {
  const top = 20;
  const base = 78;
  const max = Math.max(...days.map((x) => x.bal));
  const X = (d: number) => 13 + (d / (DAYS - 1)) * (W - 26);
  const Y = (v: number) => base - (Math.max(0, v) / max) * (base - top);
  const line = days.map((x, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(x.bal).toFixed(1)}`).join("");
  const area = `${line}L${X(DAYS - 1)} ${base}L${X(0)} ${base}Z`;
  return {
    line,
    area,
    bills: BILLS.map((b) => ({ x: X(b.d), y: Y(days[b.d].bal) })),
    labelX: X(1) + 8,
    hintX: X(20),
    hintY: Y(days[20]?.bal ?? 0) - 10,
    curX: X(curDay),
  };
}
