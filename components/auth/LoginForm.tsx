"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Segmented } from "@/components/ui/Chips";
import { supabaseEnabled } from "@/lib/supabase/env";
import { browserAuth } from "@/lib/supabase/browser";
import { AppleLogo, GoogleLogo } from "./BrandLogos";
import { GoogleSignIn } from "./GoogleSignIn";
import { useT } from "@/components/LangProvider";

const LIVE = supabaseEnabled();

/** 081 234 5678 → +66812345678 */
export function toE164(phone: string) {
  return `+66${phone.replace(/\D/g, "").replace(/^0/, "")}`;
}


/** Phone OTP: set NEXT_PUBLIC_PHONE_LOGIN=1 after the Phone provider + an SMS provider are enabled in Supabase. Apple stays hidden until switched on. */
const PHONE_LOGIN = process.env.NEXT_PUBLIC_PHONE_LOGIN === "1";
const APPLE_LOGIN = false;

export function LoginForm({ next, initialError }: { next?: string; initialError?: string }) {
  const t = useT();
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
      if (!/^0\d{9}$/.test(digits)) return setError(t("ใส่เบอร์มือถือ 10 หลัก เช่น 081 234 5678", "Enter a 10-digit mobile number, e.g. 081 234 5678"));
      if (LIVE) {
        setBusy(true);
        const { error: err } = await browserAuth().auth.signInWithOtp({ phone: toE164(digits) });
        setBusy(false);
        if (err) return setError(t("ส่งรหัสไม่สำเร็จ ลองอีกครั้ง หรือเข้าสู่ระบบด้วย Google", "Couldn't send the code. Try again or continue with Google"));
      }
      router.push(`/login/otp?to=${encodeURIComponent(phone)}${q}`);
    } else {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError(t("ใส่อีเมลให้ถูกต้อง เช่น you@example.com", "Enter a valid email, e.g. you@example.com"));
      if (LIVE) {
        setBusy(true);
        // The email template appends `&token_hash=...` to this, so it always carries a query string
        // (supabase/templates/magic_link.html → /auth/confirm, which works on any device).
        const emailRedirectTo = `${window.location.origin}/auth/confirm?type=email${next ? `&next=${encodeURIComponent(next)}` : ""}`;
        const { error: err } = await browserAuth().auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo } });
        setBusy(false);
        if (err) return setError(err.status === 429 ? t("ขอลิงก์บ่อยเกินไป รอสักครู่แล้วลองใหม่", "Too many requests. Wait a moment and try again") : t("ส่งลิงก์ไม่สำเร็จ ลองอีกครั้ง", "Couldn't send the link. Try again"));
      }
      setSentTo(email);
    }
  }

  if (sentTo) {
    return (
      <>
        <h1>{t("เช็กอีเมลของคุณ", "Check your email")}</h1>
        <p className="fq-am-lead">
          {t("ส่งลิงก์เข้าสู่ระบบไปที่", "We sent a sign-in link to")} <b style={{ color: "#0F1B33" }}>{sentTo}</b>{t(" แล้ว ลิงก์ใช้ได้ 1 ชั่วโมง", ". The link works for 1 hour.")}
        </p>
        {!LIVE && <a href={start} className="fa-btn primary block">{t("เปิดลิงก์ (จำลอง)", "Open link (demo)")}</a>}
        <button type="button" className="fa-btn text block" style={{ marginTop: 8 }} onClick={() => setSentTo("")}>
          {t("ใช้อีเมลอื่น", "Use another email")}
        </button>
      </>
    );
  }

  return (
    <>
      <h1 className="fq-desk">{t("เข้าสู่ระบบหรือสมัครสมาชิก", "Log in or sign up")}</h1>
      <p className="fq-am-lead fq-desk">{t("ใช้บัญชีเดียวกันได้ทั้งแอปและเว็บ ถ้ายังไม่มีบัญชี ระบบจะพาสมัครต่อให้อัตโนมัติ", "One account for the app and the web. New here? We'll take you through sign-up.")}</p>
      {PHONE_LOGIN && (
      <div className="fq-desk" style={{ marginBottom: 18, alignSelf: "flex-start" }}>
        <Segmented
          role="tablist"
          label={t(t("วิธีเข้าสู่ระบบ", "Sign-in method"), "Sign-in method")}
          value={method}
          onChange={(k) => {
            setMethod(k);
            setError("");
          }}
          options={[
            { key: "phone", label: t("เบอร์โทร", "Phone") },
            { key: "email", label: t("อีเมล", "Email") },
          ]}
        />
      </div>
      )}
      <form onSubmit={submit} noValidate>
        {method === "phone" ? (
          <label className="fa-field">
            <span>{t("เบอร์โทรศัพท์", "Phone number")}</span>
            <span style={{ display: "flex", gap: 10 }}>
              <span className="fa-input" aria-hidden="true" style={{ flex: "none", width: 92, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, color: "#33405A" }}>+66</span>
              <input className="fa-input" type="tel" inputMode="numeric" placeholder="081 234 5678" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" aria-invalid={!!error} aria-describedby={error ? "login-err" : undefined} />
            </span>
          </label>
        ) : (
          <label className="fa-field">
            <span>{t("อีเมล", "Email")}</span>
            <input className="fa-input" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" aria-invalid={!!error} aria-describedby={error ? "login-err" : undefined} />
          </label>
        )}
        {error && (
          <p id="login-err" role="alert" style={{ margin: "-6px 0 14px", fontSize: 14, color: "#B4321F" }}>
            {error}
          </p>
        )}
        <button type="submit" className="fa-btn primary block" disabled={busy} aria-busy={busy}>
          {busy ? t("กำลังส่ง…", "Sending…") : method === "phone" ? t("ส่งรหัส OTP", "Send OTP code") : t("ส่งลิงก์เข้าสู่ระบบ", "Send sign-in link")}
        </button>
      </form>
      <div className="fq-or">{t("หรือ", "or")}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <GoogleSignIn
          next={next}
          fallback={
            <a href={LIVE ? oauth("google") : start} className="fa-btn ghost block">
              <GoogleLogo />
              {t("ดำเนินการต่อด้วย Google", "Continue with Google")}
            </a>
          }
        />
        {APPLE_LOGIN && (
          <a href={LIVE ? oauth("apple") : start} className="fa-btn ghost block">
            <AppleLogo />
            {t("ดำเนินการต่อด้วย Apple", "Continue with Apple")}
          </a>
        )}
      </div>
      <p style={{ margin: "22px 0 0", fontSize: 13, lineHeight: 1.6, color: "#6B768C", textAlign: "center" }}>
        {t("การดำเนินการต่อถือว่าคุณยอมรับ", "By continuing you agree to the")}{" "}
        <Link href="/legal/terms" style={{ color: "#233C78", fontWeight: 600 }}>{t("ข้อกำหนดการใช้งาน", "Terms of use")}</Link> {t("และ", "and")}{" "}
        <Link href="/legal/privacy" style={{ color: "#233C78", fontWeight: 600 }}>{t("นโยบายความเป็นส่วนตัว", "Privacy policy")}</Link>
      </p>
    </>
  );
}
