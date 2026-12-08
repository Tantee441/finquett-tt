"use client";
import { useEffect } from "react";

/**
 * Shown when a page fails in the browser. Two common causes on Cloudflare Workers:
 * the page's code changed in a new deploy (old script files are gone), or the server
 * ran out of resources (error 1102) while sending page data. A full reload fixes the first;
 * we do it once automatically.
 */
export function ErrorScreen({ error, reset }: { error: Error & { digest?: string }; reset?: () => void }) {
  const stale = /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Connection closed/i.test(`${error.name} ${error.message}`);
  useEffect(() => {
    console.error(error);
    if (!stale) return;
    const key = "fq_reloaded_at";
    const last = Number(sessionStorage.getItem(key) || 0);
    if (Date.now() - last > 30_000) {
      sessionStorage.setItem(key, String(Date.now()));
      window.location.reload();
    }
  }, [error, stale]);
  return (
    <main style={{ minHeight: "60vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 24, textAlign: "center", fontFamily: "inherit", color: "#0F1B33" }}>
      <h1 style={{ margin: 0, fontSize: 22 }}>โหลดหน้านี้ไม่สำเร็จ</h1>
      <p style={{ margin: 0, maxWidth: 420, color: "#5B6476", lineHeight: 1.6 }}>Something went wrong loading this page. ลองโหลดใหม่อีกครั้ง ถ้ายังไม่ได้ ให้แจ้งผู้ดูแลพร้อมรหัสด้านล่าง</p>
      <div style={{ display: "flex", gap: 10 }}>
        <button type="button" onClick={() => window.location.reload()} style={{ height: 44, padding: "0 20px", borderRadius: 12, border: 0, background: "#233C78", color: "#FFFFFF", font: "inherit", fontWeight: 700, cursor: "pointer" }}>
          โหลดใหม่
        </button>
        {reset && (
          <button type="button" onClick={reset} style={{ height: 44, padding: "0 20px", borderRadius: 12, border: "1px solid #C3CAD6", background: "#FFFFFF", color: "#233C78", font: "inherit", fontWeight: 600, cursor: "pointer" }}>
            ลองอีกครั้ง
          </button>
        )}
      </div>
      <code style={{ fontSize: 12, color: "#8D97A8" }}>{error.digest ?? (error.name || "Error")}: {String(error.message).slice(0, 160)}</code>
    </main>
  );
}
