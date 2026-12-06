"use client";
import { useLang } from "@/components/LangProvider";
import { EN_MONTHS, TH_MONTHS } from "@/lib/format";

const pad = (n: number) => String(n).padStart(2, "0");

/** "ธันวาคม 2569" / "December 2026" for a YYYY-MM-DD date. */
export function monthTitle(iso: string, lang: "th" | "en") {
  const [y, m] = iso.split("-").map(Number);
  return lang === "en" ? `${EN_MONTHS[m - 1]} ${y}` : `${TH_MONTHS[m - 1]} ${y + 543}`;
}

/**
 * Month grid for the month of `today` (Bangkok date, YYYY-MM-DD). A dot marks days that have stories
 * (`counts` per date); days after today are disabled. `value` and `onPick` use YYYY-MM-DD.
 */
export function MiniCalendar({ today, value, counts, onPick, size = 38 }: { today: string; value: string; counts: Record<string, number>; onPick: (date: string) => void; size?: number }) {
  const lang = useLang();
  const en = lang === "en";
  const [y, m] = today.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const names = (en ? "Su Mo Tu We Th Fr Sa" : "อา จ อ พ พฤ ศ ส").split(" ");
  return (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 4, textAlign: "center", fontSize: 12, color: "#8D97A8", marginBottom: 4 }}>
        {names.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 4 }}>
        {Array.from({ length: first }, (_, i) => (
          <span key={`b${i}`} />
        ))}
        {Array.from({ length: days }, (_, i) => i + 1).map((d) => {
          const iso = `${y}-${pad(m)}-${pad(d)}`;
          const on = value === iso;
          const n = counts[iso] ?? 0;
          const future = iso > today;
          const label = en ? `${d} ${EN_MONTHS[m - 1]}${n ? `, ${n} stories` : ""}` : `${d} ${TH_MONTHS[m - 1]}${n ? `, ${n} ข่าว` : ""}`;
          return (
            <button
              key={d}
              type="button"
              disabled={future}
              aria-pressed={on}
              aria-label={label}
              onClick={() => onPick(iso)}
              style={{ position: "relative", height: size, border: 0, borderRadius: 12, font: "inherit", fontSize: 13, cursor: future ? "default" : "pointer", ...(on ? { background: "#233C78", color: "#FFFFFF", fontWeight: 700 } : future ? { background: "transparent", color: "#B7C0CF" } : { background: "#F3F6FB", color: "#0F1B33" }) }}
            >
              {d}
              <span style={{ position: "absolute", left: "50%", bottom: 5, width: 4, height: 4, marginLeft: -2, borderRadius: 9, background: n ? (on ? "#E87B35" : "#233C78") : "transparent" }} />
            </button>
          );
        })}
      </div>
    </>
  );
}
