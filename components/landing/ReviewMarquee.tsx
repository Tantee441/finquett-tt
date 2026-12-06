import Image from "next/image";
import { content, contentFor } from "@/lib/content";
import { maskSurname } from "@/lib/mask-name";
import { getLang, getT } from "@/lib/lang-server";

type Review = (typeof content.reviews)[number];

/** Stand-in mark until each card has a photo the reviewer consented to. */
const TESTIMONIAL_AVATAR = "/testimonials/finquett-logo.png";

function ReviewCard({ r }: { r: Review }) {
  // Example testimonial. Replace quote, role, and firstName/lastName with a consented review before launch.
  const name = maskSurname(r.firstName, r.lastName);
  return (
    <figure className="lp-card" style={{ margin: 0, padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <span aria-hidden="true" style={{ fontFamily: "var(--font-display)", fontSize: 48, lineHeight: 0.6, color: "#E87B35" }}>
        “
      </span>
      <blockquote style={{ margin: 0, fontSize: 16, lineHeight: 1.7 }}>{r.quote}</blockquote>
      <figcaption style={{ display: "flex", alignItems: "center", gap: 12, marginTop: "auto" }}>
        <Image
          src={TESTIMONIAL_AVATAR}
          alt={name}
          width={256}
          height={256}
          sizes="56px"
          style={{ width: 56, height: 56, borderRadius: 999, objectFit: "cover", flex: "none", boxShadow: "0 6px 16px rgba(11,26,56,.18)" }}
        />
        <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.4, minWidth: 0 }}>
          <b style={{ fontSize: 15 }}>{name}</b>
          <span style={{ fontSize: 13, color: "#6B768C" }}>{r.role}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export async function ReviewMarquee() {
  const t = await getT();
  const reviews = contentFor(await getLang()).reviews;
  // Repeat so one set is wider than the widest viewport; the second half is a visual copy.
  const set = [...reviews, ...reviews];
  return (
    <section className="lp-sec" aria-labelledby="testimonials-heading">
      <div className="lp-in">
        <h2 id="testimonials-heading" className="lp-h2" style={{ marginBottom: 8 }}>
          Testimonial
        </h2>
        <p className="lp-lead" style={{ marginBottom: 32 }}>
          {t("ตัวอย่างความคิดเห็นก่อนเปิดตัว", "Sample feedback before launch")}
        </p>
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
