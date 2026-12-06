"use client";
import { useEffect, useState } from "react";
import { DEFAULT_TOPICS, load, save, DEMO_LIKED, DEMO_SAVED } from "@/lib/client-store";
import { ListGroup } from "@/components/ui/ListGroup";
import { Switch } from "@/components/ui/Switch";
import { useLang } from "@/components/LangProvider";
import { useSetLang } from "@/components/auth/LangSwitch";
import type { Lang } from "@/lib/i18n";

/** Counts that live in the browser until Supabase: topics, saved, liked. */
export function useCounts() {
  const [c, setC] = useState({ topics: 3, saved: 4, liked: 3 });
  useEffect(() => {
    setC({ topics: load<string[]>("topics", DEFAULT_TOPICS).length, saved: load<string[]>("saved", DEMO_SAVED).length, liked: load<string[]>("liked", DEMO_LIKED).length });
  }, []);
  return c;
}

export function ProfileStats() {
  const c = useCounts();
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
      {[
        [c.topics, "หัวข้อที่ติดตาม"],
        [c.saved, "บันทึกไว้"],
        [c.liked, "ถูกใจ"],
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
  const c = useCounts();
  return (
    <ListGroup
      title="ข่าวของฉัน"
      rows={[
        { label: "ถูกใจและบันทึกไว้", value: String(c.saved + c.liked), href: "/profile/saved" },
        { label: "หัวข้อที่ติดตาม", value: String(c.topics), href: "/profile/topics" },
        { label: "ประวัติแชทกับ AI", value: "3", href: "/ai" },
      ]}
    />
  );
}

export function DisplaySettings() {
  const [dark, setDark] = useState(false);
  const lang = useLang();
  const setLang = useSetLang();
  useEffect(() => {
    setDark(load("dark", false));
  }, []);
  return (
    <ListGroup title="การแสดงผล">
      <div style={{ padding: "0 18px" }}>
        <div style={{ display: "flex", alignItems: "center", minHeight: 60, borderBottom: "1px solid rgba(15,27,51,.06)" }}>
          <span style={{ flex: 1, display: "flex", flexDirection: "column", lineHeight: 1.3 }}>
            <span style={{ fontSize: 15 }}>โหมดมืด</span>
            {dark && <span style={{ fontSize: 12, color: "#6B768C" }}>บันทึกการตั้งค่าแล้ว ธีมมืดจะมาในเวอร์ชันถัดไป</span>}
          </span>
          <Switch
            label="โหมดมืด"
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
            <span style={{ fontSize: 12, color: "#6B768C" }}>ภาษาของแอปและสรุปข่าวจาก AI</span>
          </span>
          <div role="group" aria-label="ภาษา / Language" style={{ display: "flex", gap: 2, padding: 3, borderRadius: 999, background: "rgba(15,27,51,.06)" }}>
            {[
              ["th", "ไทย"],
              ["en", "EN"],
            ].map(([k, t]) => (
              <button
                key={k}
                type="button"
                aria-pressed={lang === k}
                onClick={() => setLang(k as Lang)}
                style={{ height: 32, minWidth: 44, padding: "0 10px", border: 0, borderRadius: 999, font: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer", ...(lang === k ? { background: "#233C78", color: "#FFFFFF" } : { background: "transparent", color: "#5B6476" }) }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>
    </ListGroup>
  );
}

export function PrivacySettings() {
  const [msg, setMsg] = useState("");
  return (
    <>
      <ListGroup
        title="ความเป็นส่วนตัว"
        rows={[
          {
            label: "ลบประวัติแชท AI",
            onClick: () => {
              if (confirm("ลบประวัติแชทกับ AI ทั้งหมด? กู้คืนไม่ได้")) {
                save("ai_cleared", true);
                setMsg("ลบประวัติแชทแล้ว");
              }
            },
          },
          {
            label: "ล้างประวัติการอ่าน",
            onClick: () => {
              if (confirm("ล้างประวัติการอ่านทั้งหมด?")) {
                save("read", []);
                setMsg("ล้างประวัติการอ่านแล้ว");
              }
            },
          },
          {
            label: "ลบบัญชี",
            danger: true,
            onClick: async () => {
              if (!confirm("ลบบัญชีและข้อมูลทั้งหมดถาวร? ข่าวที่บันทึก หัวข้อ และประวัติแชทจะหายไป กู้คืนไม่ได้")) return;
              const res = await fetch("/api/me/delete", { method: "POST" }).catch(() => null);
              if (res?.ok) window.location.href = "/";
              else setMsg((await res?.json().catch(() => null))?.error ?? "ลบบัญชีไม่สำเร็จ ลองอีกครั้ง");
            },
          },
          { label: "ออกจากระบบ", href: "/auth/signout", danger: true },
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
