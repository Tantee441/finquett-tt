"use client";
import Link from "next/link";
import { useState } from "react";
import { Lock } from "lucide-react";
import { ImportanceBadge } from "@/components/ui/ImportanceBadge";

const T = [
  ["ยินดีต้อนรับ, {nick}", "ข่าวการเงินจากหลายแหล่งตามหัวข้อที่คุณเลือก สรุปให้อ่านง่าย เข้าใจในไม่กี่นาที"],
  ["อัปเดตวันละ 2 รอบ", "ทุกวันเวลา 06:00 และ 18:00 คัดข่าวสำคัญหัวข้อละไม่เกิน 5 ข่าว พร้อมบอกว่าสำคัญมากหรือน้อย"],
  ["News และปฏิทินข่าว", "รวมข่าวทุกหัวข้อที่คุณเลือก ค้นหาย้อนหลังได้ และกดปฏิทินดูข่าวของแต่ละวัน"],
  ["ถาม AI ต่อจากข่าวได้เลย", "สงสัยตรงไหนถามได้ทันที AI ตอบจากข่าวพร้อมแหล่งอ้างอิง FINQUETT ไม่เก็บประวัติแชท"],
];

const item: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 6, padding: 12, borderRadius: 16, background: "#F3F6FB" };
const EVENT_DAYS = [3, 9, 12, 16, 18];

function Mock({ i, nick }: { i: number; nick: string }) {
  if (i === 1)
    return (
      <div className="fq-mock" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <span style={{ fontSize: 13, color: "#6B768C" }}>เสาร์ 5 ธันวาคม</span>
        <b style={{ fontFamily: "var(--font-display)", fontSize: 24 }}>สวัสดีตอนเช้า, {nick}</b>
        <span style={{ alignSelf: "flex-start", padding: "6px 12px", borderRadius: 999, background: "rgba(232,123,53,.14)", color: "#B4561A", fontSize: 13, fontWeight: 700 }}>อ่านจบใน 2 นาที</span>
        {([[3, "Fed ชี้ยังไม่รีบลดดอกเบี้ยเพิ่ม"], [2, "หุ้นไทยฟื้นช่วงบ่าย กลุ่มธนาคารนำตลาด"], [1, "ราคาทองในประเทศปรับขึ้น 200 บาท"]] as const).map(([l, t]) => (
          <div key={t} style={item}>
            <span style={{ alignSelf: "flex-start" }}><ImportanceBadge level={l} size="md" short /></span>
            <b style={{ fontSize: 14, lineHeight: 1.4 }}>{t}</b>
          </div>
        ))}
      </div>
    );
  if (i === 2)
    return (
      <div className="fq-mock" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div style={{ padding: 16, borderRadius: 18, background: "#233C78", color: "#FFFFFF", display: "flex", flexDirection: "column", gap: 2 }}>
            <b style={{ fontFamily: "var(--font-display)", fontSize: 30 }}>06:00</b>
            <span style={{ fontSize: 13, opacity: 0.85 }}>ข่าวรอบเช้า</span>
          </div>
          <div style={{ padding: 16, borderRadius: 18, background: "#E87B35", color: "#0B1A38", display: "flex", flexDirection: "column", gap: 2 }}>
            <b style={{ fontFamily: "var(--font-display)", fontSize: 30 }}>18:00</b>
            <span style={{ fontSize: 13, opacity: 0.85 }}>ข่าวรอบเย็น</span>
          </div>
        </div>
        <b style={{ fontSize: 15 }}>หัวข้อละ 5 ข่าว เรียงตามความสำคัญ</b>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          <ImportanceBadge level={3} size="md" short />
          <ImportanceBadge level={2} size="md" short />
          <ImportanceBadge level={1} size="md" short />
        </div>
        <p style={{ margin: 0, padding: "12px 14px", borderRadius: 14, background: "#F3F6FB", fontSize: 14, color: "#33405A" }}>3 หัวข้อ = 15 ข่าวต่อรอบ, 30 ข่าวต่อวัน</p>
      </div>
    );
  if (i === 3)
    return (
      <div className="fq-mock" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <b style={{ fontSize: 16 }}>ธันวาคม 2569</b>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, textAlign: "center", fontSize: 11, color: "#8D97A8" }}>
          {["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"].map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
          <span />
          {Array.from({ length: 21 }, (_, k) => k + 1).map((d) => {
            const on = d === 5;
            return (
              <span key={d} style={{ height: 36, borderRadius: 10, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, fontSize: 13, ...(on ? { background: "#233C78", color: "#FFFFFF", fontWeight: 700 } : {}) }}>
                {d}
                <i style={{ width: 4, height: 4, borderRadius: 9, background: on ? "#FFFFFF" : EVENT_DAYS.includes(d) ? "#E87B35" : "transparent" }} />
              </span>
            );
          })}
        </div>
        <div style={{ padding: 12, borderRadius: 14, background: "#F3F6FB", display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={{ fontSize: 12, color: "#6B768C" }}>5 ธ.ค. มี 12 ข่าว</span>
          <b style={{ fontSize: 14 }}>Fed ชี้ยังไม่รีบลดดอกเบี้ยเพิ่ม</b>
        </div>
      </div>
    );
  return (
    <div className="fq-mock" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <span style={{ alignSelf: "flex-end", maxWidth: "80%", padding: "12px 14px", borderRadius: "18px 18px 4px 18px", background: "#233C78", color: "#FFFFFF", fontSize: 14 }}>ข่าวนี้กระทบเงินกู้บ้านไหม</span>
      <span style={{ maxWidth: "88%", padding: "12px 14px", borderRadius: "18px 18px 18px 4px", background: "#F3F6FB", fontSize: 14, lineHeight: 1.6 }}>
        ธนาคารไทย 3 แห่งเพิ่งลด MLR ผู้กู้อัตราลอยตัวอาจผ่อนน้อยลง <b style={{ color: "#233C78" }}>[1]</b>
      </span>
      <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#6B768C" }}>
        <Lock size={13} aria-hidden="true" />
        ไม่เก็บประวัติ
      </span>
    </div>
  );
}

export function Tour({ nick, start = 1 }: { nick: string; start?: number }) {
  const [i, setI] = useState(start >= 1 && start <= 4 ? Math.floor(start) : 1);
  const [title, body] = T[i - 1];
  return (
    <div className="fq-tour">
      <div className="fq-tour-vis" aria-hidden="true">
        <Mock i={i} nick={nick} />
      </div>
      <div className="fq-tour-tx" aria-live="polite">
        <span className="fq-tour-n" style={{ fontSize: 14, fontWeight: 700, color: "#B4561A" }}>{i} / 4</span>
        <h1>{title.replace("{nick}", nick)}</h1>
        <p>{body}</p>
        <div className="fq-tour-dots" style={{ display: "flex", gap: 8, margin: "8px 0" }} aria-hidden="true">
          {[1, 2, 3, 4].map((k) => (
            <span key={k} style={{ height: 8, borderRadius: 999, width: k === i ? 28 : 8, background: k === i ? "#233C78" : "rgba(15,27,51,.15)", transition: "width .2s" }} />
          ))}
        </div>
        <div className="fq-tour-act" style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {i > 1 && (
            <button type="button" className="fa-btn ghost fq-desk" onClick={() => setI(i - 1)}>ย้อนกลับ</button>
          )}
          {i < 4 ? (
            <button type="button" className="fa-btn primary" style={{ minWidth: 180 }} onClick={() => setI(i + 1)}>ถัดไป</button>
          ) : (
            <>
              <Link href="/permission" className="fa-btn primary">เริ่มอ่านข่าว</Link>
              <Link href="/pro" className="fa-btn accent">ทดลอง Pro ฟรี 15 วัน</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
