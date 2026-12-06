"use client";
import { useState } from "react";
import { Landmark, CreditCard, TrendingUp, Globe, Briefcase, ShieldCheck, Wallet, Scale, type LucideIcon } from "lucide-react";
import { content } from "@/lib/content";
import { tabKeys } from "./SummaryShowcase";

const ICONS: LucideIcon[] = [Landmark, CreditCard, TrendingUp, Globe, Briefcase, ShieldCheck, Wallet, Scale];
const DEFAULT_GROUP = Math.max(0, content.topicGroups.findIndex((g) => g.th === "ตลาดทุนและการลงทุน"));

export function TopicBrowser() {
  const groups = content.topicGroups;
  const [gi, setGi] = useState(DEFAULT_GROUP);
  const cur = groups[gi];
  const total = groups.reduce((n, g) => n + g.topics.length, 0);

  return (
    <section className="lp-sec" style={{ background: "#FFFFFF" }}>
      <div className="lp-in">
        <h2 className="lp-h2" style={{ textAlign: "center" }}>
          {total} หัวข้อ ใน {groups.length} หมวด
        </h2>
        <p className="lp-lead" style={{ margin: "0 auto 36px", textAlign: "center" }}>
          กดแต่ละหมวดเพื่อดูหัวข้อทั้งหมด ผู้ใช้ฟรีติดตามได้ 3 หัวข้อ เปลี่ยนได้ทุกเมื่อ
        </p>
        <div className="lp-grid4 lp-cats" role="tablist" aria-label="หมวดหัวข้อ">
          {groups.map((g, i) => {
            const Icon = ICONS[i] ?? Landmark;
            const on = i === gi;
            return (
              <button
                key={g.en}
                type="button"
                role="tab"
                id={`tg-tab-${i}`}
                aria-controls="tg-panel"
                aria-selected={on}
                tabIndex={on ? 0 : -1}
                className="lp-cat"
                onClick={() => setGi(i)}
                onKeyDown={(e) => tabKeys(e, i, groups.length, setGi)}
              >
                <span className="lp-cat-ic">
                  <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 2, textAlign: "left" }}>
                  <b style={{ fontSize: 16, lineHeight: 1.35 }}>{g.th}</b>
                  <span className="lp-cat-sub">{g.topics.length} หัวข้อ</span>
                </span>
              </button>
            );
          })}
        </div>
        <div id="tg-panel" role="tabpanel" aria-labelledby={`tg-tab-${gi}`} className="lp-catpanel" style={{ marginTop: 16, padding: "26px 28px", borderRadius: 28, background: "#F3F6FB" }}>
          <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <b style={{ fontFamily: "var(--font-display)", fontSize: 24 }}>{cur.th}</b>
            <span style={{ fontSize: 14, color: "#6B768C" }}>
              {cur.en}, {cur.topics.length} หัวข้อ
            </span>
            <span style={{ marginTop: 6, fontSize: 15, lineHeight: 1.65, color: "#4A5468" }}>{cur.description}</span>
          </span>
          <ul className="lp-topic-list" key={gi}>
            {cur.topics.map((t) => (
              <li key={t} className="lp-swap">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
