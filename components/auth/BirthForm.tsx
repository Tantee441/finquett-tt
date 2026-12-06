"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { TH_MONTHS } from "@/lib/format";
import { load, save } from "@/lib/client-store";
import { useT } from "@/components/LangProvider";

const YEARS = Array.from({ length: 80 }, (_, i) => 2556 - i);

export function BirthForm() {
  const t = useT();
  const router = useRouter();
  const [d, setD] = useState(14);
  const [m, setM] = useState(3);
  const [y, setY] = useState(2538);
  useEffect(() => {
    const b = load<string>("birth", "");
    if (b) {
      const [yy, mm, dd] = b.split("-").map(Number);
      setY(yy + 543);
      setM(mm);
      setD(dd);
    }
  }, []);
  const maxDay = new Date(y - 543, m, 0).getDate();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const day = Math.min(d, maxDay);
    save("birth", `${y - 543}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
    router.push("/signup/topics");
  }

  return (
    <form onSubmit={submit}>
      <h1>{t("วันเกิดของคุณ", "Your birthday")}</h1>
      <p className="fq-am-lead">{t("ใช้ปรับข่าวและคำอธิบายให้เหมาะกับช่วงชีวิต เช่น เรื่องภาษีหรือการเกษียณ ไม่แสดงให้ผู้อื่นเห็น", "Helps tailor news and explanations to your stage of life, such as tax or retirement. Never shown to others.")}</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr 1.2fr", gap: 10, marginBottom: 18 }}>
        <label className="fa-field" style={{ margin: 0 }}>
          <span>{t("วัน", "Day")}</span>
          <select className="fa-input" value={Math.min(d, maxDay)} onChange={(e) => setD(+e.target.value)}>
            {Array.from({ length: maxDay }, (_, i) => (
              <option key={i} value={i + 1}>{i + 1}</option>
            ))}
          </select>
        </label>
        <label className="fa-field" style={{ margin: 0 }}>
          <span>{t("เดือน", "Month")}</span>
          <select className="fa-input" value={m} onChange={(e) => setM(+e.target.value)}>
            {TH_MONTHS.map((t, i) => (
              <option key={t} value={i + 1}>{t}</option>
            ))}
          </select>
        </label>
        <label className="fa-field" style={{ margin: 0 }}>
          <span>{t("ปี (พ.ศ.)", "Year (B.E.)")}</span>
          <select className="fa-input" value={y} onChange={(e) => setY(+e.target.value)}>
            {YEARS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>
      </div>
      <p style={{ display: "flex", gap: 10, margin: "0 0 26px", padding: "14px 16px", borderRadius: 16, background: "rgba(35,60,120,.06)", fontSize: 14, lineHeight: 1.6, color: "#33405A" }}>
        <ShieldCheck size={18} color="#233C78" style={{ flex: "none", marginTop: 2 }} aria-hidden="true" />
        {t("ข้อมูลส่วนตัวเก็บตาม PDPA แก้ไขหรือลบได้ทุกเมื่อที่โปรไฟล์", "Personal data is kept under the PDPA. Edit or delete it any time in your profile.")}
      </p>
      <div style={{ display: "flex", gap: 10 }}>
        <Link href="/signup/name" className="fa-btn ghost" style={{ flex: "none" }}>{t("ย้อนกลับ", "Back")}</Link>
        <button type="submit" className="fa-btn primary" style={{ flex: 1 }}>{t("ถัดไป", "Next")}</button>
      </div>
    </form>
  );
}
