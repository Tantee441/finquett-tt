"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { contentFor, featureScreens } from "@/lib/content";
import { tabKeys } from "./SummaryShowcase";
import { PhoneStatusBar } from "./DeviceChrome";
import { useLang } from "@/components/LangProvider";
import { makeT } from "@/lib/i18n";

const STEP_MS = 5200;

export function FeatureSwitcher() {
  const lang = useLang();
  const t = makeT(lang);
  const features = contentFor(lang).features;
  const n = features.length;
  const [cur, setCur] = useState(0);
  const [tick, setTick] = useState(0); // restarts the progress bar + chip animation
  const [auto, setAuto] = useState(true);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.hidden) return;
    timer.current = setInterval(() => {
      setCur((c) => (c + 1) % n);
      setTick((t) => t + 1);
    }, STEP_MS);
  }, [n]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setAuto(!reduce);
    if (reduce) return;
    start();
    // Pause while the browser tab is hidden; resume (and restart the bar) when visible.
    const onVis = () => {
      if (document.hidden) {
        if (timer.current) clearInterval(timer.current);
      } else {
        setTick((t) => t + 1);
        start();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      if (timer.current) clearInterval(timer.current);
    };
  }, [start]);

  const pick = (i: number) => {
    setCur(i);
    setTick((t) => t + 1);
    if (auto) start();
  };

  return (
    <section id="features" className="lp-sec">
      <div className="lp-in">
        <h2 className="lp-h2" style={{ textAlign: "center" }}>
          <span className="lp-nowrap">{t("ทุกอย่างที่ต้องใช้", "Everything you need")}</span> <span className="lp-nowrap">{t("ในแอปเดียว", "in one app")}</span>
        </h2>
        <p className="lp-lead" style={{ margin: "0 auto 40px", textAlign: "center" }}>
          {t("ใช้ได้ทั้งมือถือ แท็บเล็ต และคอมพิวเตอร์", "On your phone, tablet and computer")}
        </p>
        <div className={`lp-fx${auto ? "" : " lp-fx-paused"}`}>
          <div className="lp-fx-list" role="tablist" aria-label={t("ฟีเจอร์ของ FINQUETT", "FINQUETT features")} aria-orientation="vertical">
            {features.map((f, i) => {
              const on = i === cur;
              return (
                <button
                  key={f.title}
                  type="button"
                  role="tab"
                  id={`fx-tab-${i}`}
                  aria-controls="fx-stage"
                  aria-selected={on}
                  tabIndex={on ? 0 : -1}
                  className="lp-fx-item"
                  onClick={() => pick(i)}
                  onKeyDown={(e) => tabKeys(e, i, n, pick)}
                >
                  <span className="lp-fx-n">{i + 1}</span>
                  <span className="lp-fx-tx">
                    <b className="lp-fx-t">
                      {f.title}
                      {f.pro && <span className="lp-fx-pro">Pro</span>}
                    </b>
                    <span className="lp-fx-d">{f.description}</span>
                    <span className="lp-fx-bar" aria-hidden="true">
                      <span key={on ? tick : -1} />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lp-fx-stage" id="fx-stage" role="tabpanel" aria-labelledby={`fx-tab-${cur}`} aria-live="polite">
            <div className="lp-fx-ring" aria-hidden="true" />
            <div className="lp-fx-phone">
              <PhoneStatusBar time="9:41" />
              {features.map((f, i) => {
                const on = i === cur;
                return (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={f.title}
                    src={featureScreens[i]}
                    alt={on ? `${t("หน้าจอแอป FINQUETT", "FINQUETT app screen")}: ${f.title}` : ""}
                    aria-hidden={on ? undefined : true}
                    loading="lazy"
                    width={390}
                    height={844}
                    style={on ? { opacity: 1, transform: "none" } : { opacity: 0, transform: `translateY(${i < cur ? "-" : ""}28px) scale(.97)` }}
                  />
                );
              })}
            </div>
            <div key={tick} className="lp-fx-chip">
              <span className="lp-fx-chip-dot" />
              {features[cur].screenChip}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
