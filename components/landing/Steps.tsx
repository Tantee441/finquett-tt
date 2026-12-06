import { contentFor } from "@/lib/content";
import { getLang, getT } from "@/lib/lang-server";

export async function Steps() {
  const lang = await getLang();
  const t = await getT();
  const content = contentFor(lang);
  return (
    <section id="how" className="lp-sec">
      <div className="lp-in">
        <h2 className="lp-h2" style={{ textAlign: "center" }}>
          {t("เริ่มได้ใน 3 ขั้น", "Start in 3 steps")}
        </h2>
        <p className="lp-lead" style={{ margin: "0 auto 40px", textAlign: "center" }}>
          {t("สมัครด้วย Google หรืออีเมล แล้วเลือกเรื่องที่สนใจ", "Sign up with Google or email, then pick what you care about")}
        </p>
        <ol className="lp-grid3" style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {content.steps.map((s) => (
            <li key={s.n} className="lp-card" style={{ padding: 26, display: "flex", flexDirection: "column", gap: 12 }}>
              <b
                aria-hidden="true"
                style={{ width: 48, height: 48, borderRadius: 16, background: "#233C78", color: "#FFFFFF", fontFamily: "var(--font-display)", fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                {s.n}
              </b>
              <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700 }}>{s.t}</h3>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.65, color: "#4A5468" }}>{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
