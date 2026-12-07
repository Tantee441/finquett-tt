"use client";
import { useEffect, useState } from "react";
import { DEFAULT_TOPICS, load, save, DEMO_LIKED, DEMO_SAVED } from "@/lib/client-store";
import { ListGroup } from "@/components/ui/ListGroup";
import { Switch } from "@/components/ui/Switch";
import { useLang } from "@/components/LangProvider";
import { useSetLang } from "@/components/auth/LangSwitch";
import type { Lang } from "@/lib/i18n";
import { useT } from "@/components/LangProvider";

/** Counts that live in the browser until Supabase: topics, saved, liked. */
export function useCounts() {
  const [c, setC] = useState({ topics: 3, saved: 4, liked: 3, ai: 0 });
  useEffect(() => {
    setC({ topics: load<string[]>("topics", DEFAULT_TOPICS).length, saved: load<string[]>("saved", DEMO_SAVED).length, liked: load<string[]>("liked", DEMO_LIKED).length, ai: load<boolean>("ai_cleared", false) ? 0 : load<number>("ai_threads", 3) });
  }, []);
  return c;
}

export function ProfileStats() {
  const t = useT();
  const c = useCounts();
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
      {[
        [c.topics, t("หมวดที่ติดตาม", "Followed categories")],
        [c.saved, t("บันทึกไว้", "Saved")],
        [c.liked, t("ถูกใจ", "Liked")],
      ].map(([v, k]) => (
        <div key={k} style={{ padding: 16, borderRadius: 20, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)" }}>
          <b style={{ display: "block", fontFamily: "var(--font-display)", fontSize: 26 }}>{v}</b>
          <span style={{ fontSize: 13, color: "#5B6476" }}>{k}</span>
        </div>
      ))}
    </div>
  );
}

export function MyNews() {
  const t = useT();
  const c = useCounts();
  return (
    <ListGroup
      title={t("ข่าวของฉัน", "My news")}
      rows={[
        { label: t("ถูกใจและบันทึกไว้", "Liked and saved"), value: String(c.saved + c.liked), href: "/profile/saved" },
        { label: t("หมวดที่ติดตาม", "Followed categories"), value: String(c.topics), href: "/profile/topics" },
        { label: t("ประวัติแชทกับ AI", "AI chat history"), value: String(c.ai), href: "/ai" },
      ]}
    />
  );
}

export function DisplaySettings() {
  const t = useT();
  const [dark, setDark] = useState(false);
  const lang = useLang();
  const setLang = useSetLang();
  useEffect(() => {
    setDark(load("dark", false));
  }, []);
  return (
    <ListGroup title={t("การแสดงผล", "Display")}>
      <div style={{ padding: "0 18px" }}>
        <div style={{ display: "flex", alignItems: "center", minHeight: 60, borderBottom: "1px solid rgba(15,27,51,.06)" }}>
          <span style={{ flex: 1, display: "flex", flexDirection: "column", lineHeight: 1.3 }}>
            <span style={{ fontSize: 15 }}>{t("โหมดมืด", "Dark mode")}</span>
            {dark && <span style={{ fontSize: 12, color: "#6B768C" }}>{t("บันทึกการตั้งค่าแล้ว ธีมมืดจะมาในเวอร์ชันถัดไป", "Setting saved. Dark theme arrives in the next version.")}</span>}
          </span>
          <Switch
            label={t("โหมดมืด", "Dark mode")}
            on={dark}
            onChange={(v) => {
              setDark(v);
              save("dark", v);
            }}
          />
        </div>
        <div style={{ display: "flex", alignItems: "center", minHeight: 64 }}>
          <span style={{ flex: 1, display: "flex", flexDirection: "column", lineHeight: 1.3 }}>
            <span style={{ fontSize: 15 }}>ภาษา / Language</span>
            <span style={{ fontSize: 12, color: "#6B768C" }}>{t("ภาษาของแอปและสรุปข่าวจาก AI", "Language of the app and AI news summaries")}</span>
          </span>
          <div role="group" aria-label="ภาษา / Language" style={{ display: "flex", gap: 2, padding: 3, borderRadius: 999, background: "rgba(15,27,51,.06)" }}>
            {[
              ["th", "ไทย"],
              ["en", "EN"],
            ].map(([k, label]) => (
              <button
                key={k}
                type="button"
                aria-pressed={lang === k}
                onClick={() => setLang(k as Lang)}
                style={{ height: 32, minWidth: 44, padding: "0 10px", border: 0, borderRadius: 999, font: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer", ...(lang === k ? { background: "#233C78", color: "#FFFFFF" } : { background: "transparent", color: "#5B6476" }) }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </ListGroup>
  );
}

export function PrivacySettings() {
  const t = useT();
  const [msg, setMsg] = useState("");
  return (
    <>
      <ListGroup
        title={t("ความเป็นส่วนตัว", "Privacy")}
        rows={[
          {
            label: t("ลบประวัติแชท AI", "Delete AI chat history"),
            onClick: () => {
              if (confirm(t("ลบประวัติแชทกับ AI ทั้งหมด? กู้คืนไม่ได้", "Delete all AI chat history? This cannot be undone."))) {
                save("ai_cleared", true);
                setMsg(t("ลบประวัติแชทแล้ว", "Chat history deleted"));
              }
            },
          },
          {
            label: t("ล้างประวัติการอ่าน", "Clear reading history"),
            onClick: () => {
              if (confirm(t("ล้างประวัติการอ่านทั้งหมด?", "Clear all reading history?"))) {
                save("read", []);
                setMsg(t("ล้างประวัติการอ่านแล้ว", "Reading history cleared"));
              }
            },
          },
          {
            label: t("ลบบัญชี", "Delete account"),
            danger: true,
            onClick: async () => {
              if (!confirm(t("ลบบัญชีและข้อมูลทั้งหมดถาวร? ข่าวที่บันทึก หัวข้อ และประวัติแชทจะหายไป กู้คืนไม่ได้", "Permanently delete your account and all data? Saved news, topics and chat history will be lost. This cannot be undone."))) return;
              const res = await fetch("/api/me/delete", { method: "POST" }).catch(() => null);
              if (res?.ok) window.location.href = "/";
              else setMsg((await res?.json().catch(() => null))?.error ?? t("ลบบัญชีไม่สำเร็จ ลองอีกครั้ง", "Could not delete the account. Please try again."));
            },
          },
          { label: t("ออกจากระบบ", "Log out"), href: "/auth/signout", danger: true },
        ]}
      />
      {msg && (
        <p role="status" style={{ margin: "-8px 4px 0", fontSize: 13, color: "#1E7A4C", fontWeight: 600 }}>
          {msg}
        </p>
      )}
    </>
  );
}
