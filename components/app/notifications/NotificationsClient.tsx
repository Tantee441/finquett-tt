"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, Crown, Flame, Info, LineChart, Settings2 } from "lucide-react";
import type { NotificationItem, Plan } from "@/lib/api/types";
import { TH_MONTHS_SHORT } from "@/lib/format";
import { load, save } from "@/lib/client-store";
import { Switch } from "@/components/ui/Switch";

type Kind = "round" | "hot" | "wrap" | "sys" | "pro";
type Item = {
  k: Kind;
  t: string;
  d: string;
  m: string;
  href: string;
  unread?: boolean;
};

const KIND: Record<Kind, { fg: string; bg: string; Icon: typeof Bell }> = {
  round: { fg: "#233C78", bg: "rgba(35,60,120,.10)", Icon: Bell },
  hot: { fg: "#B4561A", bg: "rgba(232,123,53,.15)", Icon: Flame },
  wrap: { fg: "#FFFFFF", bg: "#233C78", Icon: LineChart },
  sys: { fg: "#5B6476", bg: "rgba(15,27,51,.06)", Icon: Info },
  pro: { fg: "#B4561A", bg: "rgba(232,123,53,.15)", Icon: Crown },
};

/** Mock feed until Supabase. Pro sees real-time alerts; free sees the trial notice instead. */
const GROUPS: { h: string; items: Item[] }[] = [
  {
    h: "วันนี้",
    items: [
      {
        k: "round",
        t: "ข่าวรอบ 18:00 มาแล้ว",
        d: "15 ข่าวในหัวข้อของคุณ สำคัญมาก 3 ข่าว",
        m: "18:00",
        href: "/news",
        unread: true,
      },
      {
        k: "hot",
        t: "สำคัญมาก: Fed ชี้ยังไม่รีบลดดอกเบี้ยเพิ่ม",
        d: "ข่าวสำคัญแบบเรียลไทม์ (Pro)",
        m: "14:12",
        href: "/story/fed-minutes-nov",
        unread: true,
      },
      {
        k: "round",
        t: "ข่าวรอบ 06:00 มาแล้ว",
        d: "15 ข่าว อ่านจบใน 3 นาที",
        m: "06:00",
        href: "/news",
      },
    ],
  },
  {
    h: "เมื่อวาน",
    items: [
      {
        k: "round",
        t: "ข่าวรอบ 18:00 มาแล้ว",
        d: "ตลาดหุ้นไทยฟื้นช่วงบ่าย และอีก 14 ข่าว",
        m: "18:00",
        href: "/news",
      },
      {
        k: "wrap",
        t: "Weekly Wrap พร้อมแล้ว",
        d: "สรุป 128 ข่าวของสัปดาห์ในไม่กี่หน้า",
        m: "09:00",
        href: "/wrap/weekly",
      },
      {
        k: "sys",
        t: "Pro ทดลองใช้ฟรี 15 วัน",
        d: "ข่าวเรียลไทม์ การวิเคราะห์ AI และ Finance Wrap",
        m: "08:00",
        href: "/pro",
        unread: true,
      },
    ],
  },
];

type Prefs = {
  am: boolean;
  pm: boolean;
  hot: boolean;
  wrapW: boolean;
  promo: boolean;
};
const DEFAULT_PREFS: Prefs = {
  am: true,
  pm: true,
  hot: false,
  wrapW: true,
  promo: false,
};
const SETS: { k: keyof Prefs; t: string; d: string; pro?: boolean }[] = [
  { k: "am", t: "ข่าวรอบ 06:00", d: "สรุปข่าวรอบเช้า" },
  { k: "pm", t: "ข่าวรอบ 18:00", d: "สรุปข่าวรอบเย็น" },
  {
    k: "hot",
    t: "ข่าวสำคัญมากแบบเรียลไทม์",
    d: "แจ้งทันทีเมื่อมีข่าวใหญ่ระหว่างรอบ",
    pro: true,
  },
  {
    k: "wrapW",
    t: "Finance Wrap",
    d: "สรุปทุกวันอาทิตย์และต้นเดือน",
    pro: true,
  },
  { k: "promo", t: "ข่าวสารจาก FINQUETT", d: "ฟีเจอร์ใหม่และโปรโมชัน" },
];

/** Server notifications → the day groups this screen draws (Bangkok time). */
function toGroups(list: NotificationItem[]): { h: string; items: Item[] }[] {
  const bkk = (iso: string) => new Date(Date.parse(iso) + 7 * 3600_000).toISOString();
  const today = bkk(new Date().toISOString()).slice(0, 10);
  const out: { h: string; items: Item[] }[] = [];
  for (const n of list) {
    const t = bkk(n.at);
    const day = t.slice(0, 10);
    const diff = Math.round((Date.parse(today) - Date.parse(day)) / 86400000);
    const h = diff === 0 ? "วันนี้" : diff === 1 ? "เมื่อวาน" : `${Number(day.slice(8))} ${TH_MONTHS_SHORT[Number(day.slice(5, 7)) - 1]}`;
    let g = out.find((x) => x.h === h);
    if (!g) out.push((g = { h, items: [] }));
    g.items.push({ k: n.kind === "system" ? "sys" : n.kind, t: n.title, d: n.body, m: t.slice(11, 16), href: n.href, unread: !n.read });
  }
  return out;
}

/** `settingsOnly` = the phone /notifications/settings page (design/source/PNotifSet). */
export function NotificationsClient({
  plan,
  settingsOnly = false,
  items,
}: {
  plan: Plan;
  settingsOnly?: boolean;
  /** Real notifications (Supabase mode). Without them the design fixtures are shown. */
  items?: NotificationItem[] | null;
}) {
  const pro = plan === "pro";
  const [read, setRead] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  useEffect(() => {
    setRead(load("notif_read", false));
    setPrefs({ ...DEFAULT_PREFS, ...load<Partial<Prefs>>("notif_prefs", {}) });
  }, []);
  const groups = items
    ? toGroups(items)
    : GROUPS.map((g) => ({
        ...g,
        items: g.items.filter((n) => (pro ? n.k !== "sys" : n.k !== "hot")),
      }));
  const unread = read
    ? 0
    : groups.reduce((a, g) => a + g.items.filter((n) => n.unread).length, 0);

  function setPref(k: keyof Prefs, v: boolean) {
    const next = { ...prefs, [k]: v };
    setPrefs(next);
    save("notif_prefs", {
      ...load("notif_prefs", {}),
      ...next,
      wrapM: next.wrapW,
    });
  }

  const settingsEl = (
    <aside
      id="settings"
      className="fq-notif-set"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 14,
        scrollMarginTop: 24,
      }}
    >
      <section
        style={{
          padding: 20,
          borderRadius: 24,
          background: "#FFFFFF",
          border: "1px solid rgba(15,27,51,.06)",
          boxShadow: "0 6px 18px rgba(35,60,120,.06)",
        }}
      >
        {!settingsOnly && (
          <>
            <h2 style={{ margin: "0 0 4px", fontSize: 17, fontWeight: 700 }}>
              ตั้งค่าการแจ้งเตือน
            </h2>
            <p style={{ margin: "0 0 8px", fontSize: 13, color: "#6B768C" }}>
              เลือกว่าอยากรับแจ้งเตือนเรื่องไหน
            </p>
          </>
        )}
        {SETS.map((s) => {
          const locked = !!s.pro && !pro;
          return (
            <div
              key={s.k}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                minHeight: 64,
                borderTop: "1px solid rgba(15,27,51,.06)",
              }}
            >
              <span
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  lineHeight: 1.35,
                }}
              >
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 15,
                    fontWeight: 600,
                  }}
                >
                  {s.t}
                  {s.pro && (
                    <span
                      style={{
                        height: 20,
                        padding: "0 7px",
                        borderRadius: 999,
                        background: "rgba(232,123,53,.16)",
                        color: "#B4561A",
                        fontSize: 11,
                        fontWeight: 700,
                        lineHeight: "20px",
                      }}
                    >
                      Pro
                    </span>
                  )}
                </span>
                <span style={{ fontSize: 12, color: "#6B768C" }}>
                  {locked ? (
                    <Link
                      href="/pro"
                      style={{ color: "#B4561A", fontWeight: 600 }}
                    >
                      ใช้ได้เมื่อเป็น Pro
                    </Link>
                  ) : (
                    s.d
                  )}
                </span>
              </span>
              <Switch
                label={s.t}
                on={!locked && prefs[s.k]}
                disabled={locked}
                onChange={(v) => setPref(s.k, v)}
              />
            </div>
          );
        })}
      </section>
      <p
        style={{
          margin: "0 6px",
          fontSize: 13,
          lineHeight: 1.6,
          color: "#6B768C",
        }}
      >
        บนเว็บ การแจ้งเตือนต้องเปิดสิทธิ์ในเบราว์เซอร์ด้วย ถ้ายังไม่ได้รับ
        ตรวจที่การตั้งค่าของเบราว์เซอร์
      </p>
    </aside>
  );
  if (settingsOnly) return settingsEl;

  return (
    <>
      <header
        className="fq-bh"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          marginBottom: 24,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-display)",
              fontSize: 30,
              lineHeight: 1.25,
              fontWeight: 700,
            }}
          >
            การแจ้งเตือน
          </h1>
          <p
            role="status"
            style={{ margin: "4px 0 0", fontSize: 15, color: "#5B6476" }}
          >
            {unread ? `ยังไม่ได้อ่าน ${unread} รายการ` : "อ่านครบแล้ว"}
          </p>
        </div>
        <button
          type="button"
          disabled={!unread}
          onClick={() => {
            setRead(true);
            save("notif_read", true);
          }}
          style={{
            height: 42,
            padding: "0 16px",
            borderRadius: 12,
            border: "1px solid rgba(15,27,51,.08)",
            background: "#FFFFFF",
            color: "#233C78",
            font: "inherit",
            fontSize: 14,
            fontWeight: 700,
            cursor: unread ? "pointer" : "default",
            opacity: unread ? 1 : 0.6,
          }}
        >
          อ่านทั้งหมดแล้ว
        </button>
        <Link
          href="/notifications/settings"
          aria-label="ตั้งค่าการแจ้งเตือน"
          className="fq-only-m"
          style={{
            flex: "none",
            width: 44,
            height: 44,
            borderRadius: 999,
            border: "1px solid rgba(15,27,51,.08)",
            background: "#FFFFFF",
            color: "#233C78",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Settings2 size={19} aria-hidden="true" />
        </Link>
      </header>
      <div className="fq-cols">
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {groups.length === 0 && (
            <p style={{ margin: 0, padding: "28px 22px", borderRadius: 24, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", fontSize: 15, color: "#5B6476", textAlign: "center" }}>
              ยังไม่มีการแจ้งเตือน ข่าวรอบ 06:00 และ 18:00 จะแจ้งที่นี่
            </p>
          )}
          {groups.map((g) => (
            <section key={g.h}>
              <h2
                style={{
                  margin: "0 4px 10px",
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#233C78",
                }}
              >
                {g.h}
              </h2>
              <div
                style={{
                  borderRadius: 24,
                  overflow: "hidden",
                  background: "#FFFFFF",
                  border: "1px solid rgba(15,27,51,.06)",
                  boxShadow: "0 6px 18px rgba(35,60,120,.06)",
                }}
              >
                {g.items.map((n, i) => {
                  const u = n.unread && !read;
                  const K = KIND[n.k];
                  return (
                    <Link
                      key={i}
                      href={n.href}
                      style={{
                        display: "flex",
                        gap: 14,
                        alignItems: "flex-start",
                        padding: "16px 18px",
                        borderBottom:
                          i < g.items.length - 1
                            ? "1px solid rgba(15,27,51,.06)"
                            : 0,
                        textDecoration: "none",
                        color: "#0F1B33",
                        background: u ? "rgba(35,60,120,.035)" : undefined,
                      }}
                    >
                      <span
                        style={{
                          flex: "none",
                          width: 42,
                          height: 42,
                          borderRadius: 13,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: K.fg,
                          background: K.bg,
                        }}
                      >
                        <K.Icon size={19} aria-hidden="true" />
                      </span>
                      <span
                        style={{
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                          gap: 3,
                        }}
                      >
                        <b style={{ fontSize: 15, lineHeight: 1.4 }}>{n.t}</b>
                        <span
                          style={{
                            fontSize: 14,
                            color: "#4A5468",
                            lineHeight: 1.5,
                          }}
                        >
                          {n.d}
                        </span>
                      </span>
                      <span
                        style={{
                          flex: "none",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "flex-end",
                          gap: 8,
                        }}
                      >
                        <span style={{ fontSize: 12, color: "#6B768C" }}>
                          {n.m}
                        </span>
                        <span
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: 999,
                            background: u ? "#E87B35" : "transparent",
                          }}
                        />
                        {u && <span className="fq-sr">ยังไม่ได้อ่าน</span>}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
        {settingsEl}
      </div>
    </>
  );
}
