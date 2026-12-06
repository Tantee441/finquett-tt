"use client";
import type { Importance } from "@/lib/api/types";
import { useLang } from "@/components/LangProvider";

const C = { 1: ["#6B768C", "rgba(15,27,51,.06)"], 2: ["#233C78", "rgba(35,60,120,.09)"], 3: ["#B4561A", "rgba(232,123,53,.15)"] } as const;
const LONG = { 1: "สำคัญน้อย", 2: "สำคัญปานกลาง", 3: "สำคัญมาก" } as const;
const SHORT = { 1: "สำคัญน้อย", 2: "ปานกลาง", 3: "สำคัญมาก" } as const;
const EN = { 1: "Low", 2: "Medium", 3: "High" } as const;

type Props = { level: Importance; size?: "sm" | "md" | "lg"; short?: boolean; className?: string };

/** 3-level importance badge with signal bars (HANDOFF §6.2). sm=22px, md=24px, lg=28px tall. */
export function ImportanceBadge({ level, size = "sm", short, className }: Props) {
  const lang = useLang();
  const [fg, bg] = C[level];
  const h = size === "lg" ? 28 : size === "md" ? 24 : 22;
  return (
    <span
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        height: h,
        padding: size === "lg" ? "0 12px" : "0 9px",
        borderRadius: 999,
        fontSize: size === "lg" ? 13 : 12,
        fontWeight: 700,
        color: fg,
        background: bg,
        whiteSpace: "nowrap",
        flex: "none",
      }}
    >
      <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "flex-end", gap: 1.5, height: 10 }}>
        {[4, 7, 10].map((bh, i) => (
          <span key={bh} style={{ width: 3, height: bh, borderRadius: 2, background: i + 1 <= level ? fg : "rgba(15,27,51,.15)" }} />
        ))}
      </span>
      {lang === "en" ? EN[level] : (short ? SHORT : LONG)[level]}
    </span>
  );
}
