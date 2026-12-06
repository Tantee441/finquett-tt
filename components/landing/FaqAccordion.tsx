"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { contentFor } from "@/lib/content";
import { useLang } from "@/components/LangProvider";
import { makeT } from "@/lib/i18n";

export function FaqAccordion() {
  const lang = useLang();
  const t = makeT(lang);
  const content = contentFor(lang);
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="lp-sec" style={{ paddingTop: 48 }}>
      <div className="lp-in" style={{ maxWidth: 860 }}>
        <h2 className="lp-h2" style={{ textAlign: "center", marginBottom: 32 }}>
          {t("คำถามที่พบบ่อย", "Frequently asked questions")}
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {content.faq.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className="lp-card" style={{ borderRadius: 20, boxShadow: "none" }}>
                <h3 style={{ margin: 0 }}>
                  <button type="button" className="lp-faq-btn" aria-expanded={isOpen} aria-controls={`faq-${i}`} id={`faq-q-${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
                    <span style={{ flex: 1 }}>{f.q}</span>
                    <span className="lp-faq-ic" aria-hidden="true">
                      <Plus size={18} strokeWidth={2} />
                    </span>
                  </button>
                </h3>
                <div id={`faq-${i}`} role="region" aria-labelledby={`faq-q-${i}`} hidden={!isOpen} className="lp-swap" style={{ flexDirection: "column", gap: 12, padding: "0 22px 22px", maxWidth: 720, display: isOpen ? "flex" : "none" }}>
                  {f.a.map((p) => (
                    <p key={p} style={{ margin: 0, fontSize: 16, lineHeight: 1.75, color: "#4A5468" }}>
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
