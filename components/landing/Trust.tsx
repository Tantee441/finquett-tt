import { Check } from "lucide-react";
import { contentFor } from "@/lib/content";
import { getLang, getT } from "@/lib/lang-server";

export async function Trust() {
  const content = contentFor(await getLang());
  return (
    <section className="lp-sec" style={{ paddingBottom: 48 }}>
      <div className="lp-in lp-grid3">
        {content.trust.map((t) => (
          <div key={t.t} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
            <span style={{ flex: "none", width: 44, height: 44, borderRadius: 14, background: "rgba(35,60,120,.08)", color: "#233C78", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Check size={18} strokeWidth={2.4} aria-hidden="true" />
            </span>
            <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <b style={{ fontSize: 17 }}>{t.t}</b>
              <span style={{ fontSize: 15, lineHeight: 1.6, color: "#4A5468" }}>{t.d}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
