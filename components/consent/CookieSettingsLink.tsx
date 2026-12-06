"use client";

import { ChevronRight } from "lucide-react";
import { useConsent } from "@/components/consent/consent-context";

/** Reopens the consent choices. Used in the footer on every page. */
export function CookieSettingsLink({ className }: { className?: string }) {
  const { openSettings } = useConsent();
  return (
    <button type="button" className={className ?? "lp-cookie"} onClick={openSettings}>
      ตั้งค่าคุกกี้
    </button>
  );
}

/** Same action, styled as a profile settings row. */
export function CookieSettingsRow() {
  const { openSettings } = useConsent();
  return (
    <button
      type="button"
      onClick={openSettings}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        minHeight: 56,
        padding: "0 18px",
        width: "100%",
        boxSizing: "border-box",
        background: "transparent",
        border: 0,
        font: "inherit",
        fontSize: 15,
        textAlign: "left",
        cursor: "pointer",
        color: "#0F1B33",
      }}
    >
      <span style={{ flex: 1 }}>ตั้งค่าคุกกี้</span>
      <ChevronRight size={18} color="#8D97A8" aria-hidden="true" />
    </button>
  );
}
