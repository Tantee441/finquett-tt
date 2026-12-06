"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useConsent } from "@/components/consent/consent-context";

function CategorySwitch({
  id,
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="consent-row">
      <div>
        <label htmlFor={id}>{label}</label>
        <p>{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        className={checked ? "consent-switch on" : "consent-switch"}
        aria-checked={checked}
        disabled={disabled}
        onClick={() => {
          if (!disabled) onChange(!checked);
        }}
      >
        <span className="consent-knob" />
        <span className="fq-sr">{checked ? "เปิด" : "ปิด"}</span>
      </button>
    </div>
  );
}

export function CookieBanner() {
  const { ready, record, settingsOpen, openSettings, closeSettings, acceptAll, rejectNonEssential, save } = useConsent();
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<{ analytics: boolean; marketing: boolean } | null>(null);
  const analytics = draft?.analytics ?? record?.analytics ?? false;
  const marketing = draft?.marketing ?? record?.marketing ?? false;

  useEffect(() => {
    if (!settingsOpen) setDraft(null);
  }, [settingsOpen]);

  useEffect(() => {
    if (!settingsOpen) return;
    const root = dialogRef.current;
    if (!root) return;
    const previously = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusable = () =>
      Array.from(root.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), [href]")).filter((el) => !el.hasAttribute("disabled"));
    root.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeSettings();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previously?.focus();
    };
  }, [settingsOpen, closeSettings]);

  if (!ready) return null;

  if (settingsOpen) {
    return (
      <div className="consent-overlay">
        <div
          ref={dialogRef}
          className="consent-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
        >
          <h2 id={titleId}>ตั้งค่าคุกกี้</h2>
          <p className="consent-lead">
            คุกกี้ที่จำเป็นทำงานเสมอ คุกกี้เพื่อการวิเคราะห์และการตลาดจะทำงานเมื่อคุณเปิดไว้เท่านั้น อ่านรายละเอียดใน{" "}
            <Link href="/cookies">นโยบายคุกกี้</Link>
          </p>
          <CategorySwitch
            id="consent-necessary"
            label="คุกกี้ที่จำเป็น"
            description="ใช้เพื่อเข้าสู่ระบบ ความปลอดภัย และจดจำตัวเลือกนี้ ปิดไม่ได้"
            checked
            disabled
            onChange={() => undefined}
          />
          <CategorySwitch
            id="consent-analytics"
            label="คุกกี้เพื่อการวิเคราะห์"
            description="ช่วยให้เราเห็นภาพรวมการใช้งานเพื่อปรับปรุงบริการ"
            checked={analytics}
            onChange={(next) => setDraft({ analytics: next, marketing })}
          />
          <CategorySwitch
            id="consent-marketing"
            label="คุกกี้เพื่อการตลาด"
            description="ใช้แสดงและวัดผลโฆษณาสำหรับผู้ใช้แพ็กเกจ Free"
            checked={marketing}
            onChange={(next) => setDraft({ analytics, marketing: next })}
          />
          <div className="consent-actions">
            <button type="button" className="fa-btn primary" onClick={() => save({ analytics, marketing })}>
              บันทึกการตั้งค่า
            </button>
            <button type="button" className="fa-btn ghost" onClick={acceptAll}>
              ยอมรับทั้งหมด
            </button>
            <button type="button" className="fa-btn ghost" onClick={rejectNonEssential}>
              ปฏิเสธคุกกี้ที่ไม่จำเป็น
            </button>
            <button type="button" className="fa-btn text" onClick={closeSettings}>
              ปิด
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (record) return null;

  return (
    <div className="consent-banner" role="dialog" aria-labelledby={titleId} aria-describedby={`${titleId}-body`}>
      <div className="consent-card">
        <h2 id={titleId}>คุกกี้บน FINQUETT</h2>
        <p id={`${titleId}-body`}>
          เราใช้คุกกี้ที่จำเป็นเพื่อให้เว็บไซต์ทำงาน คุกกี้เพื่อการวิเคราะห์และคุกกี้เพื่อการโฆษณาจะไม่ทำงานจนกว่าคุณจะยินยอม
          คุณเลือกได้ว่าจะยอมรับทั้งหมด ปฏิเสธคุกกี้ที่ไม่จำเป็น หรือตั้งค่าเอง
        </p>
        <p>
          <Link href="/cookies">อ่านนโยบายคุกกี้</Link>
        </p>
        <div className="consent-actions">
          <button type="button" className="fa-btn primary" onClick={acceptAll}>
            ยอมรับทั้งหมด
          </button>
          <button type="button" className="fa-btn ghost" onClick={rejectNonEssential}>
            ปฏิเสธคุกกี้ที่ไม่จำเป็น
          </button>
          <button type="button" className="fa-btn text" onClick={openSettings}>
            ตั้งค่า
          </button>
        </div>
      </div>
    </div>
  );
}
