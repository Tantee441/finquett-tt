"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, RefreshCw } from "lucide-react";

const QR_SECONDS = 15 * 60;

/**
 * Illustrative QR only. In production render the image Stripe returns in
 * `next_action.promptpay_display_qr_code` (image_url_svg / image_url_png) and use
 * its `expires_at` — never build a PromptPay payload yourself.
 */
function useFakeQr(seed: string, n = 25) {
  return useMemo(() => {
    let h = 2166136261;
    for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    const rnd = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
    const cells: [number, number][] = [];
    const finder = (x: number, y: number) => x < 8 && y < 8;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        if (finder(x, y) || finder(n - 1 - x, y) || finder(x, n - 1 - y)) continue;
        if (rnd() < 0.48) cells.push([x, y]);
      }
    return { n, cells };
  }, [seed, n]);
}

function Finder({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="7" height="7" fill="#0B1A38" />
      <rect x="1" y="1" width="5" height="5" fill="#FFFFFF" />
      <rect x="2" y="2" width="3" height="3" fill="#0B1A38" />
    </g>
  );
}

export function PayQR({ invoiceId, amount, email }: { invoiceId: string; amount: string; email?: string }) {
  const [since, setSince] = useState(0);
  const [left, setLeft] = useState(QR_SECONDS);
  const [paid, setPaid] = useState(false);
  const [paidEmail, setPaidEmail] = useState(email);
  const svgRef = useRef<SVGSVGElement>(null);
  const { n, cells } = useFakeQr(`${invoiceId}-${since}`);

  const fresh = useCallback(() => {
    setSince(Date.now());
    setLeft(QR_SECONDS);
  }, []);
  useEffect(fresh, [fresh]);

  useEffect(() => {
    if (paid || !since) return;
    const tick = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    const poll = setInterval(async () => {
      try {
        const r = await fetch(`/api/billing/invoice/${encodeURIComponent(invoiceId)}?since=${since}`, { cache: "no-store" });
        const j = await r.json();
        if (j.status === "paid") {
          setPaid(true);
          if (j.email) setPaidEmail(j.email);
        }
      } catch {
        /* keep polling */
      }
    }, 3000);
    return () => {
      clearInterval(tick);
      clearInterval(poll);
    };
  }, [paid, since, invoiceId]);

  const expired = left === 0;
  const mm = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;

  function save() {
    const svg = svgRef.current;
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `FINQUETT-${invoiceId}.svg`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  if (paid)
    return (
      <div role="status" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, paddingTop: 8 }}>
        <span style={{ width: 72, height: 72, borderRadius: 999, background: "rgba(30,122,76,.12)", color: "#1E7A4C", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Check size={34} strokeWidth={2.4} aria-hidden="true" />
        </span>
        <b style={{ fontSize: 18 }}>ได้รับเงินแล้ว</b>
        {paidEmail && <span style={{ fontSize: 14, color: "#5B6476" }}>ส่งใบเสร็จไปที่ {paidEmail} แล้ว</span>}
        <Link href="/checkout/success" className="fa-btn primary" style={{ minWidth: 220, marginTop: 6 }}>ไปต่อ</Link>
      </div>
    );

  return (
    <>
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: 18, borderRadius: 24, border: "1px solid rgba(15,27,51,.08)", background: "#FFFFFF" }}>
        <span style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: 34, padding: "0 12px", borderRadius: 10, background: "#0B1A38", color: "#FFFFFF", fontSize: 12, fontWeight: 700, boxSizing: "border-box" }}>PromptPay (ใช้โลโก้ทางการ)</span>
        <svg ref={svgRef} role="img" aria-label={`QR PromptPay ยอด ${amount} บาท`} width="200" height="200" viewBox={`-1 -1 ${n + 2} ${n + 2}`} shapeRendering="crispEdges" style={{ display: "block", opacity: expired ? 0.15 : 1 }}>
          <rect x="-1" y="-1" width={n + 2} height={n + 2} fill="#FFFFFF" />
          <Finder x={0} y={0} />
          <Finder x={n - 7} y={0} />
          <Finder x={0} y={n - 7} />
          {cells.map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#0B1A38" />
          ))}
        </svg>
        {expired && (
          <button type="button" onClick={fresh} className="fa-btn primary" style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-30%)" }}>
            <RefreshCw size={16} aria-hidden="true" /> สร้าง QR ใหม่
          </button>
        )}
        <span style={{ fontSize: 12, color: "#8D97A8" }}>ภาพประกอบ QR จริงสร้างโดย Stripe</span>
      </div>
      <span role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 600, color: expired ? "#B4321F" : "#233C78" }}>
        {expired ? (
          "QR หมดอายุแล้ว กดสร้าง QR ใหม่ ยอดเงินเท่าเดิม"
        ) : (
          <>
            <span className="fq-spinner" aria-hidden="true" />
            กำลังรอการชำระเงิน QR หมดอายุใน <b style={{ fontVariantNumeric: "tabular-nums" }}>{mm}</b>
          </>
        )}
      </span>
      <ol className="fq-co-steps" style={{ margin: "4px 0 0", padding: 0, listStyle: "none", display: "grid", gridTemplateColumns: "repeat(3, minmax(0,1fr))", gap: 10, width: "100%", textAlign: "left" }}>
        {["เปิดแอปธนาคาร แล้วเลือกสแกน QR", "สแกน QR นี้ หรือบันทึกรูปแล้วเลือกจากอัลบั้ม", `ตรวจยอด ${amount} บาท แล้วยืนยัน`].map((t, i) => (
          <li key={t} style={{ display: "flex", flexDirection: "column", gap: 6, padding: 12, borderRadius: 16, background: "#F3F6FB", fontSize: 13, lineHeight: 1.5, color: "#33405A" }}>
            <b aria-hidden="true" style={{ width: 24, height: 24, borderRadius: 999, background: "#233C78", color: "#FFFFFF", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</b>
            {t}
          </li>
        ))}
      </ol>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10, marginTop: 6 }}>
        <button type="button" className="fa-btn ghost" style={{ height: 48 }} onClick={save} disabled={expired}>บันทึกรูป QR</button>
        <Link href="/profile/billing?change=card" className="fa-btn text" style={{ height: 48 }}>เปลี่ยนไปจ่ายด้วยบัตร</Link>
      </div>
    </>
  );
}
