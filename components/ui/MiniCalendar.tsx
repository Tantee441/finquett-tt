"use client";
import { useT } from "@/components/LangProvider";

/** December 2026 month grid (starts Tuesday). Days after "today" (5) are muted. */
export const DEC_COUNTS: Record<number, number> = { 1: 9, 2: 14, 3: 11, 4: 16, 5: 12 };
const TODAY = 5;

export function MiniCalendar({ value, onPick, size = 38 }: { value: number; onPick: (d: number) => void; size?: number }) {
  const t = useT();
  const days = t("อา จ อ พ พฤ ศ ส", "Su Mo Tu We Th Fr Sa").split(" ");
  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 4, textAlign: "center", fontSize: 12, color: "#8D97A8", marginBottom: 4 }}>
        {days.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 4 }}>
        <span />
        <span />
        {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
          const on = value === d;
          const has = !!DEC_COUNTS[d];
          const future = d > TODAY;
          return (
            <button
              key={d}
              type="button"
              disabled={future}
              aria-pressed={on}
              aria-label={t(`${d} ธันวาคม${has ? `, ${DEC_COUNTS[d]} ข่าว` : ""}`, `${d} December${has ? `, ${DEC_COUNTS[d]} stories` : ""}`)}
              onClick={() => onPick(d)}
              style={{ position: "relative", height: size, border: 0, borderRadius: 12, font: "inherit", fontSize: 13, cursor: future ? "default" : "pointer", ...(on ? { background: "#233C78", color: "#FFFFFF", fontWeight: 700 } : future ? { background: "transparent", color: "#B7C0CF" } : { background: "#F3F6FB", color: "#0F1B33" }) }}
            >
              {d}
              <span style={{ position: "absolute", left: "50%", bottom: 5, width: 4, height: 4, marginLeft: -2, borderRadius: 9, background: has ? (on ? "#E87B35" : "#233C78") : "transparent" }} />
            </button>
          );
        })}
      </div>
    </>
  );
}
