import { Lock } from "lucide-react";

export function PrivateBadge() {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 6, height: 34, padding: "0 12px", borderRadius: 999, background: "rgba(35,60,120,.08)", color: "#233C78", fontSize: 13, fontWeight: 600, whiteSpace: "nowrap" }}>
      <Lock size={14} aria-hidden="true" />
      ไม่เก็บประวัติ
    </span>
  );
}
