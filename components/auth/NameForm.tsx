"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Camera, CircleCheck, User } from "lucide-react";
import { hasServerState, load, readCookie, save, setCookie } from "@/lib/client-store";

export function NameForm() {
  const router = useRouter();
  const [nick, setNick] = useState("ต้น");
  const [photo, setPhoto] = useState("");
  const [error, setError] = useState("");
  const [account, setAccount] = useState("081 234 5678");

  useEffect(() => {
    const n = readCookie("fq_nick");
    if (n || hasServerState()) setNick(n ?? "");
    setPhoto(load("avatar", ""));
    setAccount(load("account", "081 234 5678"));
  }, []);

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) return setError("รูปใหญ่เกิน 5 MB");
    const r = new FileReader();
    r.onload = () => {
      setPhoto(String(r.result));
      save("avatar", String(r.result));
      setError("");
    };
    r.readAsDataURL(f);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!nick.trim()) return setError("ใส่ชื่อเล่นก่อนไปต่อ");
    setCookie("fq_nick", nick.trim());
    router.push("/signup/birth");
  }

  return (
    <form onSubmit={submit} noValidate>
      <h1>เรียกคุณว่าอะไรดี</h1>
      <p className="fq-am-lead">ชื่อเล่นใช้ทักทายคุณในแอป เพิ่มรูปโปรไฟล์ได้ถ้าต้องการ</p>
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24 }}>
        <label style={{ position: "relative", flex: "none", cursor: "pointer" }}>
          <input type="file" accept="image/png,image/jpeg" onChange={pick} aria-label="อัปโหลดรูปโปรไฟล์" style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }} />
          <span style={{ width: 104, height: 104, borderRadius: 999, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", background: photo ? "#FFFFFF" : "linear-gradient(160deg,#FFFFFF,#E6ECF7)", border: photo ? "3px solid #FFFFFF" : "1.5px dashed #9FB0D2", boxShadow: "0 10px 26px rgba(35,60,120,.14)" }}>
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt="รูปโปรไฟล์" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <User size={42} strokeWidth={1.5} color="#6B83B8" aria-hidden="true" />
            )}
          </span>
          <span style={{ position: "absolute", right: -2, bottom: -2, width: 32, height: 32, borderRadius: 999, background: "#E87B35", color: "#0B1A38", display: "flex", alignItems: "center", justifyContent: "center", border: "3px solid #FFFFFF" }}>
            <Camera size={15} strokeWidth={2} aria-hidden="true" />
          </span>
        </label>
        <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <b style={{ fontSize: 16 }}>{photo ? "เปลี่ยนรูป" : "เพิ่มรูปโปรไฟล์ (ไม่บังคับ)"}</b>
          <span style={{ fontSize: 14, color: "#6B768C" }}>JPG หรือ PNG ไม่เกิน 5 MB</span>
        </span>
      </div>
      <label className="fa-field">
        <span>ชื่อเล่น</span>
        <input className="fa-input" value={nick} onChange={(e) => setNick(e.target.value)} placeholder="เช่น ต้น" maxLength={20} aria-invalid={!!error} />
      </label>
      {error && (
        <p role="alert" style={{ margin: "-6px 0 12px", fontSize: 14, color: "#B4321F" }}>
          {error}
        </p>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "4px 0 24px", padding: "14px 16px", borderRadius: 18, background: "linear-gradient(120deg, rgba(35,60,120,.07), rgba(232,123,53,.08))" }}>
        <span style={{ fontSize: 13, color: "#5B6476" }}>ตัวอย่างในแอป</span>
        <b style={{ fontFamily: "var(--font-display)", fontSize: 18 }}>สวัสดีตอนเช้า, {nick.trim() || "คุณ"}</b>
      </div>
      <p style={{ display: "flex", alignItems: "center", gap: 10, margin: "0 0 24px", fontSize: 14, color: "#5B6476" }}>
        <CircleCheck size={18} color="#1E7A4C" aria-hidden="true" />
        {account} ผูกกับบัญชีนี้แล้ว
      </p>
      <button type="submit" className="fa-btn primary block">ถัดไป</button>
    </form>
  );
}
