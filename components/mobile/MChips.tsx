"use client";

/** Horizontal chip row for phones (selected = navy pill). */
export function MChips({ options, value, onChange, label }: { options: { key: string; label: string }[]; value: string; onChange: (k: string) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="fq-hscroll" style={{ gap: 8 }}>
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button key={o.key} type="button" aria-pressed={on} onClick={() => onChange(o.key)} style={{ flex: "none", height: 38, padding: "0 16px", borderRadius: 999, font: "inherit", fontSize: 14, cursor: "pointer", whiteSpace: "nowrap", border: on ? "1px solid #233C78" : "1px solid rgba(15,27,51,.10)", background: on ? "#233C78" : "#FFFFFF", color: on ? "#FFFFFF" : "#0F1B33", fontWeight: on ? 700 : 400 }}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
