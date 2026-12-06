"use client";

type Opt = { key: string; label: string };

/** Pill filter chips (single select). */
export function ChipRow({ options, value, onChange, label }: { options: Opt[]; value: string; onChange: (k: string) => void; label?: string }) {
  return (
    <div role="group" aria-label={label} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {options.map((o) => (
        <button key={o.key} type="button" aria-pressed={value === o.key} className="fq-chip" onClick={() => onChange(o.key)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Segmented control (pill group), e.g. language switch or tabs. */
export function Segmented({ options, value, onChange, label, role = "group" }: { options: Opt[]; value: string; onChange: (k: string) => void; label: string; role?: "group" | "tablist" }) {
  return (
    <div className="fq-seg" role={role} aria-label={label}>
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          className="fq-seg-btn"
          role={role === "tablist" ? "tab" : undefined}
          aria-selected={role === "tablist" ? value === o.key : undefined}
          aria-pressed={role === "group" ? value === o.key : undefined}
          onClick={() => onChange(o.key)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
