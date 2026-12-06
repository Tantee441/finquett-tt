"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Segmented } from "@/components/ui/Chips";
import { supabaseEnabled } from "@/lib/supabase/env";
import { browserAuth } from "@/lib/supabase/browser";
import { AppleLogo, GoogleLogo } from "./BrandLogos";
import { GoogleSignIn } from "./GoogleSignIn";

const LIVE = supabaseEnabled();

/** 081 234 5678 → +66812345678 */
export function toE164(phone: string) {
  return `+66${phone.replace(/\D/g, "").replace(/^0/, "")}`;
}


/** Phone OTP and Apple are coded but hidden until they are switched on in Supabase. */
const PHONE_LOGIN = false;
const APPLE_LOGIN = false;

export function LoginForm({ next, initialError }: { next?: string; initialError?: string }) {
  const router = useRouter();
  const [method, setMethod] = useState(PHONE_LOGIN ? "phone" : "email");
  const [phone, setPhone] = useState(LIVE ? "" : "081 234 5678");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState(initialError ?? "");
  const [sentTo, setSentTo] = useState("");
  const q = next ? `&next=${encodeURIComponent(next)}` : "";
  const start = `/auth/start${next ? `?next=${encodeURIComponent(next)}` : ""}`;
  const oauth = (provider: string) => `/auth/start?provider=${provider}${q}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (method === "phone") {
      const digits = phone.replace(/\D/g, "");
      if (!/^0\d{9}$/.test(digits)) return setError("ใส่เบอร์มือถือ 10 หลัก เช่น 081 234 5678");
      if (LIVE) {
        setBusy(true);
        const { error: err } = await browserAuth().auth.signInWithOtp({ phone: toE164(digits) });
        setBusy(false);
        if (err) return setError("ส่งรหัสไม่สำเร็จ ลองอีกครั้ง หรือเข้าสู่ระบบด้วย Google");
      }
      router.push(`/login/otp?to=${encodeURIComponent(phone)}${q}`);
    } else {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("ใส่อีเมลให้ถูกต้อง เช่น you@example.com");
      if (LIVE) {
        setBusy(true);
        // The email template appends `&token_hash=...` to this, so it always carries a query string
        // (supabase/templates/magic_link.html → /auth/confirm, which works on any device).
        const emailRedirectTo = `${window.location.origin}/auth/confirm?type=email${next ? `&next=${encodeURIComponent(next)}` : ""}`;
        const { error: err } = await browserAuth().auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo } });
        setBusy(false);
        if (err) return setError(err.status === 429 ? "ขอลิงก์บ่อยเกินไป รอสักครู่แล้วลองใหม่" : "ส่งลิงก์ไม่สำเร็จ ลองอีกครั้ง");
      }
      setSentTo(email);
    }
  }

  if (sentTo) {
    return (
      <>
        <h1>เช็กอีเมลของคุณ</h1>
        <p className="fq-am-lead">
          ส่งลิงก์เข้าสู่ระบบไปที่ <b style={{ color: "#0F1B33" }}>{sentTo}</b> แล้ว ลิงก์ใช้ได้ 15 นาที
        </p>
        {!LIVE && <a href={start} className="fa-btn primary block">เปิดลิงก์ (จำลอง)</a>}
        <button type="button" className="fa-btn text block" style={{ marginTop: 8 }} onClick={() => setSentTo("")}>
          ใช้อีเมลอื่น
        </button>
      </>
    );
  }

  return (
    <>
      <h1 className="fq-desk">เข้าสู่ระบบหรือสมัครสมาชิก</h1>
      <p className="fq-am-lead fq-desk">ใช้บัญชีเดียวกันได้ทั้งแอปและเว็บ ถ้ายังไม่มีบัญชี ระบบจะพาสมัครต่อให้อัตโนมัติ</p>
      {PHONE_LOGIN && (
      <div className="fq-desk" style={{ marginBottom: 18, alignSelf: "flex-start" }}>
        <Segmented
          role="tablist"
          label="วิธีเข้าสู่ระบบ"
          value={method}
          onChange={(k) => {
            setMethod(k);
            setError("");
          }}
          options={[
            { key: "phone", label: "เบอร์โทร" },
            { key: "email", label: "อีเมล" },
          ]}
        />
      </div>
      )}
      <form onSubmit={submit} noValidate>
        {method === "phone" ? (
          <label className="fa-field">
            <span>เบอร์โทรศัพท์</span>
            <span style={{ display: "flex", gap: 10 }}>
              <span className="fa-input" aria-hidden="true" style={{ flex: "none", width: 92, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, color: "#33405A" }}>+66</span>
              <input className="fa-input" type="tel" inputMode="numeric" placeholder="081 234 5678" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" aria-invalid={!!error} aria-describedby={error ? "login-err" : undefined} />
            </span>
          </label>
        ) : (
          <label className="fa-field">
            <span>อีเมล</span>
            <input className="fa-input" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" aria-invalid={!!error} aria-describedby={error ? "login-err" : undefined} />
          </label>
        )}
        {error && (
          <p id="login-err" role="alert" style={{ margin: "-6px 0 14px", fontSize: 14, color: "#B4321F" }}>
            {error}
          </p>
        )}
        <button type="submit" className="fa-btn primary block" disabled={busy} aria-busy={busy}>
          {busy ? "กำลังส่ง…" : method === "phone" ? "ส่งรหัส OTP" : "ส่งลิงก์เข้าสู่ระบบ"}
        </button>
      </form>
      <div className="fq-or">หรือ</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <GoogleSignIn
          next={next}
          fallback={
            <a href={LIVE ? oauth("google") : start} className="fa-btn ghost block">
              <GoogleLogo />ดำเนินการต่อด้วย Google
            </a>
          }
        />
        {APPLE_LOGIN && (
          <a href={LIVE ? oauth("apple") : start} className="fa-btn ghost block">
            <AppleLogo />ดำเนินการต่อด้วย Apple
          </a>
        )}
      </div>
      <p style={{ margin: "22px 0 0", fontSize: 13, lineHeight: 1.6, color: "#6B768C", textAlign: "center" }}>
        การดำเนินการต่อถือว่าคุณยอมรับ{" "}
        <Link href="/legal/terms" style={{ color: "#233C78", fontWeight: 600 }}>ข้อกำหนดการใช้งาน</Link> และ{" "}
        <Link href="/legal/privacy" style={{ color: "#233C78", fontWeight: 600 }}>นโยบายความเป็นส่วนตัว</Link>
      </p>
    </>
  );
}
