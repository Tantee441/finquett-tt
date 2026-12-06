"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { supabaseEnabled } from "@/lib/supabase/env";
import { browserAuth } from "@/lib/supabase/browser";
import { toE164 } from "./LoginForm";
import { useT } from "@/components/LangProvider";

const LIVE = supabaseEnabled();

/** 6-digit OTP with auto-advance, paste support and a resend countdown. Supabase Auth verifies it (mock: any code passes). */
export function OtpForm({ to, next }: { to: string; next?: string }) {
  const t = useT();
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [left, setLeft] = useState(42);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  function set(i: number, v: string) {
    const clean = v.replace(/\D/g, "");
    if (clean.length > 1) {
      const all = clean.slice(0, 6).split("");
      setDigits((d) => d.map((_, k) => all[k] ?? d[k]));
      refs.current[Math.min(all.length, 5)]?.focus();
      return;
    }
    setDigits((d) => d.map((x, k) => (k === i ? clean : x)));
    setError("");
    if (clean && i < 5) refs.current[i + 1]?.focus();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (digits.join("").length < 6) {
      setError(t("ใส่รหัสให้ครบ 6 หลัก", "Enter all 6 digits"));
      return;
    }
    const q = next ? `?next=${encodeURIComponent(next)}` : "";
    if (!LIVE) {
      window.location.href = `/auth/start${q}`;
      return;
    }
    setBusy(true);
    const { error: err } = await browserAuth().auth.verifyOtp({ phone: toE164(to), token: digits.join(""), type: "sms" });
    setBusy(false);
    if (err) return setError(t("รหัสไม่ถูกต้องหรือหมดอายุ ลองอีกครั้ง", "Wrong or expired code. Try again"));
    window.location.href = `/auth/finish${q}`;
  }

  async function resend() {
    setLeft(60);
    if (LIVE) {
      const { error: err } = await browserAuth().auth.signInWithOtp({ phone: toE164(to) });
      if (err) setError(t("ส่งรหัสใหม่ไม่สำเร็จ ลองอีกครั้งภายหลัง", "Couldn't resend. Try again later"));
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <h1>{t("ใส่รหัสยืนยัน", "Enter the code")}</h1>
      <p className="fq-am-lead">
        {t("ส่งรหัส 6 หลักไปที่", "We sent a 6-digit code to")} <b style={{ color: "#0F1B33" }}>{to}</b>
      </p>
      <div className="fq-otp" role="group" aria-label={t(t("รหัส OTP 6 หลัก", "6-digit OTP code"), "6-digit OTP code")}>
        {digits.map((v, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            maxLength={i === 0 ? 6 : 1}
            aria-label={t(`หลักที่ ${i + 1}`, `Digit ${i + 1}`)}
            value={v}
            onChange={(e) => set(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Backspace" && !digits[i] && i > 0) refs.current[i - 1]?.focus();
            }}
          />
        ))}
      </div>
      {error && (
        <p role="alert" style={{ margin: "0 0 10px", fontSize: 14, color: "#B4321F" }}>
          {error}
        </p>
      )}
      <p style={{ margin: "0 0 22px", fontSize: 14, color: "#5B6476" }} aria-live="polite">
        {left > 0 ? (
          <>
            {t("ส่งรหัสใหม่ได้ใน", "Resend in")} <b style={{ color: "#233C78", fontVariantNumeric: "tabular-nums" }}>0:{String(left).padStart(2, "0")}</b>
          </>
        ) : (
          <button type="button" onClick={resend} style={{ border: 0, background: "none", padding: 0, font: "inherit", fontWeight: 700, color: "#233C78", cursor: "pointer", textDecoration: "underline" }}>
            {t("ส่งรหัสใหม่", "Resend code")}
          </button>
        )}
      </p>
      <button type="submit" className="fa-btn primary block" disabled={busy} aria-busy={busy}>{busy ? t("กำลังตรวจสอบ…", "Checking…") : t("ยืนยันและเข้าสู่ระบบ", "Confirm and sign in")}</button>
      <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="fa-btn text block" style={{ marginTop: 8 }}>
        {t("แก้เบอร์โทร", "Change number")}
      </Link>
      <p style={{ margin: "18px 0 0", padding: "14px 16px", borderRadius: 16, background: "rgba(35,60,120,.06)", fontSize: 14, lineHeight: 1.6, color: "#33405A" }}>{t("บัญชีใหม่จะไปกรอกข้อมูลต่อ 3 ขั้น ถ้ามีบัญชีอยู่แล้วจะเข้าหน้าแรกทันที", "New accounts continue with 3 short steps. Existing accounts go straight home.")}</p>
    </form>
  );
}
