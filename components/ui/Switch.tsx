"use client";

export function Switch({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      style={{ flex: "none", width: 52, height: 32, padding: 3, border: 0, borderRadius: 999, cursor: disabled ? "not-allowed" : "pointer", display: "flex", background: on ? "#233C78" : "rgba(15,27,51,.14)", justifyContent: on ? "flex-end" : "flex-start", opacity: disabled ? 0.5 : 1, transition: "background .15s" }}
    >
      <span style={{ width: 26, height: 26, borderRadius: 999, background: "#FFFFFF", boxShadow: "0 2px 6px rgba(15,27,51,.2)" }} />
    </button>
  );
}
