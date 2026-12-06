"use client";
import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Lock } from "lucide-react";
import type { Importance, NewsItem, Plan } from "@/lib/api/types";
import { TH_MONTHS } from "@/lib/format";
import { ArtThumb } from "@/components/ui/ArtThumb";
import { TH_MONTHS_SHORT } from "@/lib/format";

const TH_DAYS = [
  "อาทิตย์",
  "จันทร์",
  "อังคาร",
  "พุธ",
  "พฤหัสบดี",
  "ศุกร์",
  "เสาร์",
];
/** Preview-only (no Supabase) story counts for 1–5 Dec 2026. */
const DEC_COUNTS: Record<number, number> = { 1: 9, 2: 14, 3: 11, 4: 16, 5: 12 };
const DEMO_TODAY = { y: 2026, m: 11, d: 5 }; // mock sample data covers 4–5 Dec 2026
let TODAY = DEMO_TODAY;
let COUNTS: Record<string, number> | null = null;
const key = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const IMP: Record<Importance, [string, string, string]> = {
  3: ["สำคัญมาก", "#B4561A", "rgba(232,123,53,.15)"],
  2: ["ปานกลาง", "#233C78", "rgba(35,60,120,.09)"],
  1: ["สำคัญน้อย", "#6B768C", "rgba(15,27,51,.06)"],
};

/** Demo counts: every past day has 8–16 stories. */
function countFor(m: number, d: number) {
  if (COUNTS) return COUNTS[key(TODAY.y, m, d)] ?? 0;
  if (m === TODAY.m && d > TODAY.d) return 0;
  if (m === TODAY.m) return DEC_COUNTS[d] ?? 0;
  return 8 + ((d * 7 + m * 3) % 9);
}

function daysAgo(m: number, d: number) {
  return Math.round(
    (Date.UTC(TODAY.y, TODAY.m, TODAY.d) - Date.UTC(TODAY.y, m, d)) / 86400000,
  );
}

/** `compact` = phone layout (design/source/PCalendar): small day cells with dots, day list below. */
export function CalendarView({
  news,
  plan,
  compact = false,
  counts,
  today,
}: {
  news: NewsItem[];
  plan: Plan;
  compact?: boolean;
  /** Stories per Bangkok date (Supabase mode). Without it the demo counts are used. */
  counts?: Record<string, number>;
  /** Bangkok date YYYY-MM-DD (Supabase mode). */
  today?: string;
}) {
  if (counts && today) {
    const [y, m, d] = today.split("-").map(Number);
    TODAY = { y, m: m - 1, d };
    COUNTS = counts;
  }
  const [month, setMonth] = useState(TODAY.m);
  const [day, setDay] = useState(TODAY.d);
  const [selMonth, setSelMonth] = useState(TODAY.m);
  const free = plan === "free";
  const first = new Date(Date.UTC(TODAY.y, month, 1)).getUTCDay();
  const len = new Date(Date.UTC(TODAY.y, month + 1, 0)).getUTCDate();

  const ago = daysAgo(selMonth, day);
  const locked = free && ago > 7;
  const count = countFor(selMonth, day);
  const date = `${TODAY.y}-${String(selMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  let items = news.filter((n) => n.round.date === date);
  if (!COUNTS && items.length === 0 && count > 0)
    items = news.filter((n) => n.round.date === "2026-12-05"); // sample data covers 4–5 Dec only
  const rounds = (["18:00", "06:00"] as const)
    .map((slot) => ({
      slot,
      items: items
        .filter((n) => n.round.slot === slot)
        .sort((a, b) => b.importance - a.importance),
    }))
    .filter((r) => r.items.length);
  const wd = new Date(Date.UTC(TODAY.y, selMonth, day)).getUTCDay();

  return (
    <div className={compact ? undefined : "fq-cols"}>
      <section
        aria-label="ปฏิทิน"
        style={
          compact
            ? {
                padding: 16,
                borderRadius: 28,
                background: "#FFFFFF",
                border: "1px solid rgba(15,27,51,.06)",
                boxShadow: "0 14px 34px rgba(35,60,120,.10)",
              }
            : {
                padding: 24,
                borderRadius: 24,
                background: "#FFFFFF",
                border: "1px solid rgba(15,27,51,.06)",
                boxShadow: "0 6px 18px rgba(35,60,120,.06)",
              }
        }
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: compact ? 10 : 18,
            position: "relative",
          }}
        >
          <b
            style={
              compact
                ? {
                    position: "absolute",
                    left: 48,
                    right: 48,
                    textAlign: "center",
                    fontFamily: "var(--font-display)",
                    fontSize: 18,
                    pointerEvents: "none",
                  }
                : { fontFamily: "var(--font-display)", fontSize: 22 }
            }
            aria-live="polite"
          >
            {TH_MONTHS[month]} {TODAY.y + 543}
          </b>
          <span
            style={{
              display: "flex",
              gap: 8,
              ...(compact
                ? { width: "100%", justifyContent: "space-between" }
                : {}),
            }}
          >
            {[
              {
                label: "เดือนก่อน",
                Icon: ChevronLeft,
                to: month - 1,
                ok: month > 0,
              },
              {
                label: "เดือนถัดไป",
                Icon: ChevronRight,
                to: month + 1,
                ok: month < TODAY.m,
              },
            ].map(({ label, Icon, to, ok }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                disabled={!ok}
                onClick={() => setMonth(to)}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: compact ? 999 : 12,
                  border: compact ? 0 : "1px solid rgba(15,27,51,.08)",
                  background: compact ? "transparent" : "#FFFFFF",
                  color: "#233C78",
                  cursor: ok ? "pointer" : "default",
                  opacity: ok ? 1 : 0.4,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon size={18} aria-hidden="true" />
              </button>
            ))}
          </span>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, minmax(0,1fr))",
            gap: compact ? 2 : 8,
            marginBottom: compact ? 4 : 8,
            textAlign: "center",
            fontSize: compact ? 12 : 13,
            fontWeight: compact ? 400 : 600,
            color: compact ? "#6B768C" : "#8D97A8",
          }}
        >
          {["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"].map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, minmax(0,1fr))",
            gap: compact ? 2 : 8,
          }}
        >
          {Array.from({ length: first }, (_, k) => (
            <span key={`e${k}`} />
          ))}
          {Array.from({ length: len }, (_, i) => i + 1).map((n) => {
            const sel = n === day && month === selMonth;
            const isToday = month === TODAY.m && n === TODAY.d;
            const future = month === TODAY.m && n > TODAY.d;
            const old = free && daysAgo(month, n) > 7;
            const c = countFor(month, n);
            let look: React.CSSProperties = {
              border: "1px solid rgba(15,27,51,.06)",
              background: "#FFFFFF",
              color: "#0F1B33",
            };
            if (future)
              look = {
                border: "1px dashed rgba(15,27,51,.08)",
                background: "transparent",
                color: "#AEB6C4",
              };
            if (old)
              look = {
                border: "1px solid rgba(15,27,51,.04)",
                background: "#F7F9FC",
                color: "#8D97A8",
              };
            if (isToday)
              look = {
                border: "1.5px solid #233C78",
                background: "#FFFFFF",
                color: "#233C78",
                fontWeight: 700,
              };
            if (sel)
              look = {
                border: 0,
                background: "#233C78",
                color: "#FFFFFF",
                fontWeight: 700,
                boxShadow: "0 10px 22px rgba(35,60,120,.25)",
              };
            if (compact) {
              look = sel
                ? {
                    border: 0,
                    background: "#233C78",
                    color: "#FFFFFF",
                    fontWeight: 700,
                  }
                : isToday
                  ? {
                      border: "1.5px solid #233C78",
                      background: "transparent",
                      color: "#233C78",
                      fontWeight: 700,
                    }
                  : {
                      border: 0,
                      background: "transparent",
                      color: future || old ? "#8D97A8" : "#0F1B33",
                    };
              const dot = (on: boolean) => (
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: 9,
                    background: on
                      ? sel
                        ? "#FFFFFF"
                        : "#233C78"
                      : "transparent",
                  }}
                />
              );
              return (
                <button
                  key={n}
                  type="button"
                  disabled={future}
                  aria-pressed={sel}
                  aria-label={`${n} ${TH_MONTHS[month]}${c ? `, ${c} ข่าว` : ""}${old ? ", สำหรับ Pro" : ""}`}
                  onClick={() => {
                    setDay(n);
                    setSelMonth(month);
                  }}
                  style={{
                    height: 44,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2,
                    borderRadius: 14,
                    font: "inherit",
                    fontSize: 14,
                    cursor: future ? "default" : "pointer",
                    ...look,
                  }}
                >
                  <span>{n}</span>
                  <span style={{ display: "flex", gap: 2, height: 5 }}>
                    {dot(c > 0 && !old)}
                    {c > 10 && !old && dot(true)}
                  </span>
                </button>
              );
            }
            return (
              <button
                key={n}
                type="button"
                disabled={future}
                aria-pressed={sel}
                aria-label={`${n} ${TH_MONTHS[month]}${c ? `, ${c} ข่าว` : ""}${old ? ", สำหรับ Pro" : ""}`}
                onClick={() => {
                  setDay(n);
                  setSelMonth(month);
                }}
                style={{
                  height: 76,
                  padding: 10,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  borderRadius: 16,
                  font: "inherit",
                  fontSize: 16,
                  cursor: future ? "default" : "pointer",
                  ...look,
                }}
              >
                <span
                  style={{
                    display: "flex",
                    width: "100%",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  {n}
                  {old && !sel && <Lock size={12} aria-hidden="true" />}
                </span>
                {c > 0 && (
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 600,
                      color: sel ? "#FFB27F" : old ? "#A9B1BF" : "#B4561A",
                    }}
                  >
                    {c} ข่าว
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {compact ? (
          <div
            style={{
              display: "flex",
              gap: 14,
              marginTop: 10,
              fontSize: 12,
              color: "#5B6476",
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <span
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: 9,
                  background: "#233C78",
                }}
              />
              มีข่าว
            </span>
            {free && <span>ย้อนหลังเกิน 7 วัน: Pro</span>}
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 18,
              marginTop: 18,
              fontSize: 13,
              color: "#5B6476",
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <i
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 4,
                  background: "#233C78",
                }}
              />
              วันที่เลือก
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <i
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 4,
                  border: "1.5px solid #233C78",
                  boxSizing: "border-box",
                }}
              />
              วันนี้
            </span>
            {free && (
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Lock size={14} aria-hidden="true" />
                ย้อนหลังเกิน 7 วัน: Pro
              </span>
            )}
          </div>
        )}
      </section>
      {compact && (
        <section aria-live="polite">
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              margin: "22px 4px 10px",
            }}
          >
            <h2
              style={{
                margin: 0,
                fontFamily: "var(--font-display)",
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              {TH_DAYS[wd]} {day} {TH_MONTHS_SHORT[selMonth]}
            </h2>
            {!locked && (
              <span style={{ fontSize: 13, color: "#5B6476" }}>
                {count} ข่าว
              </span>
            )}
          </div>
          {locked ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
                alignItems: "flex-start",
                padding: 20,
                borderRadius: 24,
                background: "linear-gradient(150deg, #233C78, #0B1A38)",
                color: "#FFFFFF",
              }}
            >
              <Lock size={22} color="#FFB27F" aria-hidden="true" />
              <b style={{ fontSize: 16 }}>ข่าวย้อนหลังเกิน 7 วันสำหรับ Pro</b>
              <span style={{ fontSize: 14, color: "#C9D4EC", lineHeight: 1.6 }}>
                ค้นและดูข่าวย้อนหลังได้ทั้งหมด พร้อม Finance Wrap ทุกสัปดาห์
              </span>
              <Link
                href="/pro"
                style={{
                  marginTop: 4,
                  height: 44,
                  padding: "0 20px",
                  borderRadius: 999,
                  background: "#E87B35",
                  color: "#0B1A38",
                  fontWeight: 700,
                  lineHeight: "44px",
                  textDecoration: "none",
                }}
              >
                ทดลองฟรี 15 วัน
              </Link>
            </div>
          ) : items.length === 0 ? (
            <p
              style={{
                margin: 0,
                padding: 18,
                borderRadius: 18,
                background: "#FFFFFF",
                fontSize: 14,
                color: "#5B6476",
              }}
            >
              ยังไม่มีข่าวในวันนี้ ข่าวรอบถัดไปมาเวลา 06:00
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {rounds
                .flatMap((r) => r.items)
                .map((n) => (
                  <Link
                    key={n.id}
                    href={`/story/${n.id}`}
                    style={{
                      display: "flex",
                      gap: 14,
                      alignItems: "center",
                      padding: 12,
                      borderRadius: 22,
                      background: "#FFFFFF",
                      border: "1px solid rgba(15,27,51,.06)",
                      boxShadow: "0 6px 18px rgba(35,60,120,.06)",
                      textDecoration: "none",
                      color: "#0F1B33",
                    }}
                  >
                    <span
                      style={{
                        flex: "none",
                        width: 64,
                        height: 64,
                        borderRadius: 16,
                        overflow: "hidden",
                        display: "flex",
                      }}
                    >
                      <ArtThumb kind={n.art} />
                    </span>
                    <span
                      style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: "#2F5BA8",
                        }}
                      >
                        {n.category}
                      </span>
                      <b
                        style={{
                          fontSize: 15,
                          lineHeight: 1.4,
                          fontWeight: 600,
                        }}
                      >
                        {n.title}
                      </b>
                    </span>
                  </Link>
                ))}
            </div>
          )}
        </section>
      )}
      {!compact && (
        <aside style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <section
            aria-live="polite"
            style={{
              padding: 20,
              borderRadius: 24,
              background: "#FFFFFF",
              border: "1px solid rgba(15,27,51,.06)",
              boxShadow: "0 6px 18px rgba(35,60,120,.06)",
            }}
          >
            <span style={{ fontSize: 13, color: "#6B768C" }}>
              วัน{TH_DAYS[wd]}
            </span>
            <h2
              style={{
                margin: "2px 0 14px",
                fontFamily: "var(--font-display)",
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              {day} {TH_MONTHS[selMonth]} {TODAY.y + 543}
              {count && !locked ? `, ${count} ข่าว` : ""}
            </h2>
            {locked ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  alignItems: "flex-start",
                  padding: 18,
                  borderRadius: 18,
                  background: "linear-gradient(150deg, #233C78, #0B1A38)",
                  color: "#FFFFFF",
                }}
              >
                <Lock size={22} color="#FFB27F" aria-hidden="true" />
                <b style={{ fontSize: 16 }}>ข่าวย้อนหลังเกิน 7 วันสำหรับ Pro</b>
                <span
                  style={{ fontSize: 14, color: "#C9D4EC", lineHeight: 1.6 }}
                >
                  ค้นและดูข่าวย้อนหลังได้ทั้งหมด พร้อม Finance Wrap ทุกสัปดาห์
                </span>
                <Link
                  href="/pro"
                  style={{
                    marginTop: 4,
                    padding: "10px 16px",
                    borderRadius: 12,
                    background: "#E87B35",
                    color: "#0B1A38",
                    fontWeight: 700,
                    textDecoration: "none",
                  }}
                >
                  ทดลอง Pro ฟรี 15 วัน
                </Link>
              </div>
            ) : rounds.length === 0 ? (
              <p
                style={{
                  margin: 0,
                  padding: 18,
                  borderRadius: 16,
                  background: "#F3F6FB",
                  fontSize: 14,
                  color: "#5B6476",
                }}
              >
                ยังไม่มีข่าวในวันนี้ ข่าวรอบถัดไปมาเวลา 06:00
              </p>
            ) : (
              <div
                style={{ display: "flex", flexDirection: "column", gap: 14 }}
              >
                {rounds.map((r) => (
                  <div
                    key={r.slot}
                    style={{ display: "flex", flexDirection: "column", gap: 8 }}
                  >
                    <b style={{ fontSize: 13, color: "#233C78" }}>
                      ข่าวรอบ {r.slot}
                    </b>
                    {r.items.map((n) => {
                      const [label, fg, bg] = IMP[n.importance];
                      return (
                        <Link
                          key={n.id}
                          href={`/story/${n.id}`}
                          className="fq-card-link"
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 6,
                            padding: "12px 14px",
                            borderRadius: 16,
                            background: "#F3F6FB",
                            textDecoration: "none",
                            color: "#0F1B33",
                          }}
                        >
                          <span
                            style={{
                              alignSelf: "flex-start",
                              height: 24,
                              padding: "0 9px",
                              borderRadius: 999,
                              fontSize: 12,
                              fontWeight: 700,
                              lineHeight: "24px",
                              color: fg,
                              background: bg,
                            }}
                          >
                            {label}
                          </span>
                          <b style={{ fontSize: 14, lineHeight: 1.45 }}>
                            {n.title}
                          </b>
                          <span style={{ fontSize: 12, color: "#6B768C" }}>
                            {n.category}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </section>
        </aside>
      )}
    </div>
  );
}
