import { Camera } from "lucide-react";
import { content } from "@/lib/content";

type Review = (typeof content.reviews)[number];

function ReviewCard({ r }: { r: Review }) {
  return (
    <figure className="lp-card" style={{ margin: 0, padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <span aria-hidden="true" style={{ fontFamily: "var(--font-display)", fontSize: 48, lineHeight: 0.6, color: "#E87B35" }}>
        “
      </span>
      <blockquote style={{ margin: 0, fontSize: 16, lineHeight: 1.7 }}>{r.quote}</blockquote>
      <figcaption style={{ display: "flex", alignItems: "center", gap: 12, marginTop: "auto" }}>
        {/* TODO(before launch): real photo the reviewer consented to */}
        <div className="lp-photo" role="img" aria-label="ที่วางรูปผู้ใช้จริง" style={{ height: 52, width: 52, borderRadius: 999, flex: "none", gap: 0, padding: 0 }}>
          <Camera size={24} strokeWidth={1.7} aria-hidden="true" />
        </div>
        <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.4 }}>
          <b style={{ fontSize: 15 }}>{r.name}</b>
          <span style={{ fontSize: 13, color: "#6B768C" }}>{r.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export function ReviewMarquee() {
  const reviews = content.reviews;
  // Repeat so one set is wider than the widest viewport; the second half is a visual copy.
  const set = [...reviews, ...reviews];
  return (
    <section className="lp-sec">
      <div className="lp-in">
        <h2 className="lp-h2" style={{ marginBottom: 32 }}>
          เสียงจากผู้ใช้ช่วงทดลอง
        </h2>
        <div className="lp-marquee">
          <div className="lp-marquee-track">
            {[0, 1].map((copy) => (
              <div className="lp-marquee-set" key={copy} aria-hidden={copy ? true : undefined}>
                {set.map((r, i) => (
                  <ReviewCard key={i} r={r} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
