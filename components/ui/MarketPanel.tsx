"use client";
import type { MarketQuote } from "@/lib/api/types";
import { Card, CardTitle } from "./Card";
import { useLang, useT } from "@/components/LangProvider";
import { localizeMeta } from "@/lib/format";

export function MarketTiles({ market }: { market: MarketQuote[] }) {
  const lang = useLang();
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
      {market.map((m) => {
        const up = m.change.startsWith("+");
        return (
          <div key={m.name} style={{ padding: 12, borderRadius: 16, background: "#F3F6FB", display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#5B6476" }}>
              {localizeMeta(m.name, lang)}
              <b style={{ fontSize: 12, color: up ? "#1E7A4C" : "#B4321F" }}>{m.change}</b>
            </span>
            <b style={{ fontFamily: "var(--font-display)", fontSize: 20, fontVariantNumeric: "tabular-nums" }}>{m.value}</b>
          </div>
        );
      })}
    </div>
  );
}

export function MarketPanel({ market, title: titleProp }: { market: MarketQuote[]; title?: string }) {
  const t = useT();
  const title = titleProp ?? t("ตลาดวันนี้", "Markets today");
  return (
    <Card aria-label={title}>
      <CardTitle>{title}</CardTitle>
      <MarketTiles market={market} />
      <p style={{ margin: "10px 0 0", fontSize: 12, color: "#6B768C" }}>{t("ตัวเลขตัวอย่าง", "Sample figures")}</p>
    </Card>
  );
}
