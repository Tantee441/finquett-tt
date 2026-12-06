import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";
import { requireSession } from "@/lib/session";
import { api } from "@/lib/api";
import { ART, WRAPS, type Period } from "@/lib/wraps";
import { AppShell } from "@/components/app/AppShell";
import { WrapTabs } from "@/components/app/wrap/WrapTabs";
import { MHeader } from "@/components/mobile/MobileParts";
import { supabaseEnabled } from "@/lib/supabase/env";
import { getT } from "@/lib/lang-server";

type Props = { params: Promise<{ period: string }> };

export function generateStaticParams() {
  return [{ period: "weekly" }, { period: "monthly" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { period } = await params;
  return { title: period === "monthly" ? "Monthly Wrap" : "Weekly Wrap" };
}

const card: React.CSSProperties = {
  background: "#FFFFFF",
  border: "1px solid rgba(15,27,51,.06)",
  boxShadow: "0 6px 18px rgba(35,60,120,.06)",
};

export default async function WrapPage({ params }: Props) {
  const [{ period }, session] = await Promise.all([params, requireSession()]);
  if (period !== "weekly" && period !== "monthly") notFound();
  const M = period === "monthly";
  const pro = session.plan === "pro";
  // Free users only get the cover; the Wrap body is Pro content (HANDOFF §6.1).
  const live = await api.getWrap(period as Period);
  // Live site: until the first Wrap is published, show an empty state instead of the design sample.
  const empty = !live && supabaseEnabled();
  const d = live ?? WRAPS[period as Period];
  const t = await getT();
  const emptyCard = (
    <section style={{ ...card, padding: 32, borderRadius: 28, textAlign: "center", display: "flex", flexDirection: "column", gap: 8 }}>
      <b style={{ fontFamily: "var(--font-display)", fontSize: 22 }}>{M ? t("Monthly Wrap ฉบับแรกกำลังจะมา", "The first Monthly Wrap is coming") : t("Weekly Wrap ฉบับแรกกำลังจะมา", "The first Weekly Wrap is coming")}</b>
      <span style={{ fontSize: 15, lineHeight: 1.6, color: "#5B6476" }}>{t("เราจะสรุปข่าวสำคัญในหัวข้อของคุณให้เมื่อครบรอบ", "We'll sum up the key news in your topics when the period ends.")}</span>
    </section>
  );

  const full = (
    <>
      <section
        className="fq-wrap-hero"
        style={{
          position: "relative",
          overflow: "hidden",
          display: "grid",
          gridTemplateColumns: "minmax(0,1fr) auto",
          gap: 24,
          alignItems: "end",
          padding: 32,
          marginBottom: 26,
          borderRadius: 32,
          background: M
            ? "linear-gradient(150deg,#E87B35 0%,#B4561A 45%,#5A2A10 100%)"
            : "linear-gradient(150deg,#2C4A8F 0%,#233C78 45%,#0B1A38 100%)",
          color: "#FFFFFF",
        }}
      >
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            right: -60,
            top: -80,
            width: 320,
            height: 320,
            borderRadius: 999,
            background:
              "radial-gradient(closest-side, rgba(232,123,53,.75), rgba(232,123,53,0))",
          }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 14,
              color: "#C9D4EC",
              flexWrap: "wrap",
            }}
          >
            <b
              style={{
                height: 24,
                padding: "0 10px",
                borderRadius: 999,
                background: "rgba(255,255,255,.14)",
                color: "#FFFFFF",
                fontSize: 12,
                lineHeight: "24px",
              }}
            >
              {d.kind}
            </b>
            <b
              style={{
                height: 24,
                padding: "0 10px",
                borderRadius: 999,
                background: M ? "#0B1A38" : "#E87B35",
                color: M ? "#FFFFFF" : "#0B1A38",
                fontSize: 12,
                lineHeight: "24px",
              }}
            >
              Pro
            </b>
            <span style={{ color: M ? "#FFE3CF" : undefined }}>{d.range}</span>
          </span>
          <h2
            style={{
              margin: 0,
              fontFamily: "var(--font-display)",
              fontSize: 34,
              lineHeight: 1.25,
              fontWeight: 700,
            }}
          >
            {d.title}
          </h2>
          <div
            className="fq-wh-stats"
            style={{ display: "flex", gap: 32, marginTop: 8 }}
          >
            {d.stats.map((s) => (
              <span
                key={s.k}
                className="fq-wh-stat"
                style={{ display: "flex", flexDirection: "column" }}
              >
                <b style={{ fontFamily: "var(--font-display)", fontSize: 34 }}>
                  {s.v}
                </b>
                <span
                  style={{ fontSize: 13, color: M ? "#FFE3CF" : "#C9D4EC" }}
                >
                  {s.k}
                </span>
              </span>
            ))}
          </div>
        </div>
        <Link
          href={pro ? `/wrap/${period}/story` : "/pro"}
          className="fq-wh-cta"
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: 8,
            height: 52,
            padding: "0 22px",
            borderRadius: 16,
            background: "#FFFFFF",
            color: "#233C78",
            fontWeight: 700,
            textDecoration: "none",
            whiteSpace: "nowrap",
          }}
        >
          {pro ? "ดูแบบ Story" : "ปลดล็อกด้วย Pro"}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </section>

      {!pro ? (
        <section
          style={{
            ...card,
            padding: 32,
            borderRadius: 28,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 12,
          }}
        >
          <span
            style={{
              width: 56,
              height: 56,
              borderRadius: 18,
              background: "#233C78",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Lock size={24} aria-hidden="true" />
          </span>
          <h2
            style={{
              margin: 0,
              fontFamily: "var(--font-display)",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            Finance Wrap สำหรับสมาชิก Pro
          </h2>
          <p
            style={{
              margin: 0,
              maxWidth: 520,
              fontSize: 16,
              lineHeight: 1.7,
              color: "#4A5468",
            }}
          >
            AI สรุปภาพรวม{d.unit} ประเด็นใหญ่พร้อมข่าวที่เกี่ยวข้อง ตลาด
            และเรื่องที่ต้องจับตา{d.nextUnit} ส่งให้ทุก
            {M ? "สิ้นเดือน" : "วันอาทิตย์"}
          </p>
          <Link href="/pro" className="fa-btn accent" style={{ marginTop: 6 }}>
            ทดลอง Pro ฟรี 15 วัน
          </Link>
        </section>
      ) : (
        <div className="fq-cols">
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <section style={{ ...card, padding: 24, borderRadius: 24 }}>
              <h2
                style={{
                  margin: "0 0 12px",
                  fontFamily: "var(--font-display)",
                  fontSize: 19,
                  fontWeight: 700,
                }}
              >
                AI สรุปภาพรวม{d.unit}
              </h2>
              {d.paras.map((p) => (
                <p
                  key={p}
                  style={{
                    margin: "0 0 12px",
                    fontSize: 16,
                    lineHeight: 1.8,
                    color: "#33405A",
                  }}
                >
                  {p}
                </p>
              ))}
              <p
                style={{ margin: "6px 0 0", fontSize: 12.5, color: "#8D97A8" }}
              >
                สรุปโดย AI จากข่าวในหัวข้อที่คุณติดตาม อาจคลาดเคลื่อน
                ไม่ใช่คำแนะนำการลงทุน
              </p>
            </section>
            <section>
              <h2
                style={{
                  margin: "0 0 12px",
                  fontFamily: "var(--font-display)",
                  fontSize: 19,
                  fontWeight: 700,
                }}
              >
                ประเด็นใหญ่{d.unit}นี้
              </h2>
              <div
                style={{ display: "flex", flexDirection: "column", gap: 14 }}
              >
                {d.themes.map((th) => (
                  <article
                    key={th.n}
                    style={{ ...card, padding: 22, borderRadius: 24 }}
                  >
                    <div style={{ display: "flex", gap: 16 }}>
                      <b
                        style={{
                          flex: "none",
                          width: 44,
                          height: 44,
                          borderRadius: 14,
                          background: "#233C78",
                          color: "#FFFFFF",
                          fontFamily: "var(--font-display)",
                          fontSize: 20,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {th.n}
                      </b>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ fontSize: 12, color: "#6B768C" }}>
                          {th.cat}
                        </span>
                        <h3
                          style={{
                            margin: "2px 0 6px",
                            fontSize: 19,
                            fontWeight: 700,
                          }}
                        >
                          {th.h}
                        </h3>
                        <p
                          style={{
                            margin: "0 0 14px",
                            fontSize: 15,
                            lineHeight: 1.7,
                            color: "#4A5468",
                          }}
                        >
                          {th.sum}
                        </p>
                        <div className="fq-grid2">
                          {th.news.map((n) => (
                            <Link
                              key={n.t}
                              href={
                                n.id
                                  ? `/story/${n.id}`
                                  : `/news?q=${encodeURIComponent(n.t.split(" ")[0])}`
                              }
                              className="fq-card-link"
                              style={{
                                display: "flex",
                                gap: 12,
                                alignItems: "center",
                                padding: 10,
                                borderRadius: 16,
                                background: "#F3F6FB",
                                textDecoration: "none",
                                color: "#0F1B33",
                              }}
                            >
                              <span
                                aria-hidden="true"
                                style={{
                                  flex: "none",
                                  width: 52,
                                  height: 52,
                                  borderRadius: 12,
                                  background: ART[n.art],
                                }}
                              />
                              <span
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: 2,
                                  minWidth: 0,
                                }}
                              >
                                <b style={{ fontSize: 14, lineHeight: 1.4 }}>
                                  {n.t}
                                </b>
                                <span
                                  style={{ fontSize: 12, color: "#6B768C" }}
                                >
                                  {n.m}
                                </span>
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
          <aside style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <section style={{ ...card, padding: 20, borderRadius: 24 }}>
              <h2 style={{ margin: "0 0 6px", fontSize: 16, fontWeight: 700 }}>
                ตลาด{d.unit}นี้
              </h2>
              {d.mk.map((m) => (
                <div
                  key={m.n}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 0",
                    borderTop: "1px solid rgba(15,27,51,.06)",
                  }}
                >
                  <span style={{ fontSize: 14, color: "#33405A" }}>{m.n}</span>
                  <span
                    style={{ display: "flex", alignItems: "baseline", gap: 10 }}
                  >
                    <b
                      style={{
                        fontSize: 16,
                        fontVariantNumeric: "tabular-nums",
                      }}
                    >
                      {m.v}
                    </b>
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: m.c.startsWith("+") ? "#1E7A4C" : "#B4321F",
                      }}
                    >
                      {m.c}
                    </span>
                  </span>
                </div>
              ))}
            </section>
            <section style={{ ...card, padding: 20, borderRadius: 24 }}>
              <h2 style={{ margin: "0 0 10px", fontSize: 16, fontWeight: 700 }}>
                จับตา{d.nextUnit}
              </h2>
              {d.next.map((e) => (
                <div
                  key={e.t}
                  style={{
                    display: "flex",
                    gap: 12,
                    alignItems: "center",
                    padding: "10px 0",
                    borderTop: "1px solid rgba(15,27,51,.06)",
                  }}
                >
                  <span
                    style={{
                      flex: "none",
                      width: 48,
                      height: 52,
                      borderRadius: 14,
                      background: "rgba(35,60,120,.08)",
                      color: "#233C78",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      lineHeight: 1.1,
                    }}
                  >
                    <b
                      style={{
                        fontFamily: "var(--font-display)",
                        fontSize: 19,
                      }}
                    >
                      {e.d}
                    </b>
                    <span style={{ fontSize: 11 }}>{e.mo}</span>
                  </span>
                  <b style={{ fontSize: 14, lineHeight: 1.45 }}>{e.t}</b>
                </div>
              ))}
            </section>
          </aside>
        </div>
      )}
    </>
  );

  const body = empty ? emptyCard : full;

  return (
    <AppShell
      session={session}
      active="wrap"
      mobile={
        <>
          <MHeader back="/" title="Finance Wrap" />
          <div className="fq-mtabs" style={{ padding: "4px 16px 0" }}>
            <WrapTabs period={period} />
          </div>
          <div className="fq-mpad" style={{ paddingTop: 14 }}>
            {body}
          </div>
        </>
      }
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          marginBottom: 20,
          flexWrap: "wrap",
        }}
      >
        <div style={{ flex: 1 }}>
          <h1
            style={{
              margin: 0,
              fontFamily: "var(--font-display)",
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            Finance Wrap
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: 15, color: "#5B6476" }}>
            {t("สรุปข่าวในหัวข้อของคุณรายสัปดาห์และรายเดือน", "Weekly and monthly summaries of the news in your topics")}
          </p>
        </div>
        <WrapTabs period={period} />
      </header>
      {body}
    </AppShell>
  );
}
