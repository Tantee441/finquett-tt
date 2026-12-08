"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { useT } from "@/components/LangProvider";

/** Pro member opened a story with no deep analysis yet: ask the server to make it, then reload the page data. */
export function ProAnalysisLoader({ id }: { id: string }) {
  const t = useT();
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const started = useRef(false);

  const run = async () => {
    setErr(null);
    try {
      const res = await fetch("/api/ai/analysis", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
      const j = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !j.ok) throw new Error(j.error || t("วิเคราะห์ไม่สำเร็จ", "Analysis failed"));
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "32px 0 12px" }}>
        <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 700 }}>{t("การวิเคราะห์เชิงลึกโดย AI", "AI deep analysis")}</h2>
        <span style={{ height: 22, padding: "0 9px", borderRadius: 999, background: "rgba(232,123,53,.16)", color: "#B4561A", fontSize: 11, fontWeight: 700, lineHeight: "22px" }}>Pro</span>
      </div>
      <div role="status" style={{ padding: 20, borderRadius: 24, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", display: "flex", alignItems: "center", gap: 14 }}>
        <span className={err ? undefined : "fq-pulse"} style={{ flex: "none", width: 40, height: 40, borderRadius: 999, background: "#233C78", color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Sparkles size={18} aria-hidden="true" />
        </span>
        {err ? (
          <>
            <span style={{ flex: 1, fontSize: 15, color: "#5B6476" }}>{err}</span>
            <button type="button" onClick={run} style={{ height: 38, padding: "0 16px", borderRadius: 999, border: 0, background: "#E87B35", color: "#0B1A38", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
              {t("ลองใหม่", "Retry")}
            </button>
          </>
        ) : (
          <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <b style={{ fontSize: 15 }}>{t("กำลังวิเคราะห์ข่าวนี้เชิงลึก…", "Analyzing this story in depth…")}</b>
            <span style={{ fontSize: 13, color: "#5B6476" }}>{t("ข้อเท็จจริงสำคัญ ผลกระทบ และลำดับเหตุการณ์ ใช้เวลาไม่เกินครึ่งนาที", "Key facts, impact and timeline. This takes under half a minute.")}</span>
          </span>
        )}
      </div>
    </>
  );
}
