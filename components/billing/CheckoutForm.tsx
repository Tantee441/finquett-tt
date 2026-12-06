"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Clock, ShieldCheck, X } from "lucide-react";
import { baht, PRICE, thaiDate, thaiRange, vatOf, type PayMethod, type PlanId } from "@/lib/api/billing";
import { CrownTile } from "./CoTop";

type Props = {
  account: string;
  email: string;
  plan: PlanId;
  method: PayMethod;
  trialUsed: boolean;
  /** ISO dates computed on the server: today and today + 15 days. */
  today: string;
  trialEnd: string;
  /** `?demo=declined` prefills Stripe's decline test card. */
  declinedDemo?: boolean;
  /** Live Stripe: card details are entered on Stripe Checkout, not here. */
  hostedCard?: boolean;
};

const lab: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 6, fontSize: 13, fontWeight: 600, color: "#33405A" };
const logoChip: React.CSSProperties = { height: 22, padding: "0 6px", borderRadius: 5, border: "1.5px dashed #C3CAD6", fontSize: 8, fontWeight: 700, color: "#9AA3B2", display: "inline-flex", alignItems: "center" };
const card: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 18 };

function fmtCard(v: string) {
  return v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
}
function fmtExp(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
}

export function CheckoutForm(p: Props) {
  const router = useRouter();
  const [plan, setPlan] = useState<PlanId>(p.plan);
  const [method, setMethod] = useState<PayMethod>(p.method);
  const [email, setEmail] = useState(p.email);
  const [num, setNum] = useState(p.declinedDemo ? "4000 0000 0000 0002" : "4242 4242 4242 4242");
  const [exp, setExp] = useState("08 / 28");
  const [cvc, setCvc] = useState("123");
  const [name, setName] = useState("TEENATHAD J");
  const [taxOn, setTaxOn] = useState(false);
  const [tax, setTax] = useState({ name: "", taxId: "", branch: "head", branchNo: "", address: "" });
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [declined, setDeclined] = useState("");
  const [err, setErr] = useState<{ field?: string; message: string } | null>(null);
  const [promo, setPromo] = useState("");
  const [promoMsg, setPromoMsg] = useState("");

  const isCard = method === "card";
  const trial = !p.trialUsed;
  const price = PRICE[plan];
  const yearly = plan === "pro_yearly";
  const firstDate = thaiDate(trial ? p.trialEnd : p.today);
  const per = yearly ? "ปี" : "เดือน";
  const consentText = isCard
    ? trial
      ? `ฉันยอมรับว่าเมื่อครบช่วงทดลองในวันที่ ${firstDate} ระบบจะตัดเงิน ${price} บาทต่อ${per} อัตโนมัติจนกว่าจะยกเลิก และยอมรับข้อกำหนดการใช้งาน`
      : `ฉันยอมรับว่าระบบจะตัดเงิน ${price} บาทวันนี้ และทุก${per}อัตโนมัติจนกว่าจะยกเลิก และยอมรับข้อกำหนดการใช้งาน`
    : trial
      ? `ฉันเข้าใจว่าต้องสแกนจ่ายใบแจ้งหนี้ ${price} บาทก่อนวันที่ ${firstDate} และทุกรอบต่ออายุ และยอมรับข้อกำหนดการใช้งาน`
      : `ฉันเข้าใจว่าต้องสแกนจ่าย ${price} บาทวันนี้ และทุกรอบต่ออายุ และยอมรับข้อกำหนดการใช้งาน`;
  const cta = trial ? "เริ่มทดลองฟรี 15 วัน" : isCard ? `ชำระ ${price} บาท และสมัคร Pro` : "สมัคร Pro และสแกนจ่าย";
  const bad = (f: string) => err?.field === f;
  const errFor = (f: string) =>
    bad(f) ? (
      <span id={`co-${f}-err`} role="alert" style={{ fontSize: 13, fontWeight: 500, color: "#B4321F" }}>
        {err!.message}
      </span>
    ) : null;
  const aria = (f: string) => ({ "aria-invalid": bad(f) || undefined, "aria-describedby": bad(f) ? `co-${f}-err` : undefined });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    if (!consent) return setErr({ field: "consent", message: "ติ๊กยอมรับเงื่อนไขก่อนดำเนินการต่อ" });
    setBusy(true);
    setErr(null);
    setDeclined("");
    try {
      const r = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan,
          method,
          email,
          consent,
          card: isCard && !p.hostedCard ? { number: num, exp, cvc, name } : undefined,
          tax: taxOn ? { userId: "u_demo", name: tax.name, taxId: tax.taxId, branch: tax.branch === "head" ? "head" : tax.branchNo || "branch", address: tax.address } : null,
        }),
      });
      const j = await r.json();
      if (j.ok) {
        if (j.external) {
          window.location.href = j.redirect;
          return;
        }
        router.push(j.redirect);
        router.refresh();
        return;
      }
      if (j.code === "card_declined") {
        setDeclined(j.message);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (j.code === "exists") router.push("/profile/billing");
      else setErr({ field: j.field, message: j.message });
    } catch {
      setErr({ message: "เชื่อมต่อไม่ได้ ลองอีกครั้ง ยังไม่มีการตัดเงิน" });
    }
    setBusy(false);
  }

  const summary = (
    <aside className="fq-co-sum" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <section className="fq-co-card" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>สรุปคำสั่งซื้อ</h2>
          {trial && <span style={{ height: 26, padding: "0 10px", borderRadius: 999, background: "#E87B35", color: "#0B1A38", fontSize: 12, fontWeight: 800, lineHeight: "26px" }}>ทดลองฟรี 15 วัน</span>}
        </div>
        <div className="fq-seg" role="radiogroup" aria-label="รอบบิล" style={{ display: "flex", padding: 4, borderRadius: 999, background: "rgba(15,27,51,.06)" }}>
          {(
            [
              ["pro_yearly", "รายปี ประหยัด 33%"],
              ["pro_monthly", "รายเดือน"],
            ] as const
          ).map(([k, t]) => {
            const on = plan === k;
            return (
              <button key={k} type="button" role="radio" aria-checked={on} onClick={() => setPlan(k)} style={{ flex: 1, height: 40, padding: "0 14px", border: 0, borderRadius: 999, font: "inherit", fontSize: 14, cursor: "pointer", ...(on ? { background: "#FFFFFF", color: "#233C78", fontWeight: 700, boxShadow: "0 3px 10px rgba(35,60,120,.12)" } : { background: "transparent", color: "#5B6476" }) }}>
                {t}
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <CrownTile />
          <span style={{ flex: 1, display: "flex", flexDirection: "column" }}>
            <b style={{ fontSize: 16 }}>FINQUETT Pro {yearly ? "รายปี" : "รายเดือน"}</b>
            <span style={{ fontSize: 13, color: "#6B768C" }}>{yearly ? "เฉลี่ยเดือนละ 66 บาท" : "ยกเลิกได้ทุกเมื่อ"}</span>
          </span>
          <b style={{ fontFamily: "var(--font-display)", fontSize: 20, whiteSpace: "nowrap" }}>{price} บาท</b>
        </div>
        <dl style={{ margin: 0, display: "flex", flexDirection: "column", gap: 12, paddingTop: 16, borderTop: "1px solid rgba(15,27,51,.08)", fontSize: 14 }}>
          {trial && (
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <dt style={{ color: "#5B6476" }}>ทดลองใช้ฟรี</dt>
              <dd style={{ margin: 0, fontWeight: 600 }}>{thaiRange(p.today, p.trialEnd)}</dd>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <dt style={{ color: "#5B6476" }}>{isCard ? "ตัดเงินครั้งแรก" : "ใบแจ้งหนี้แรกครบกำหนด"}</dt>
            <dd style={{ margin: 0, fontWeight: 600 }}>{trial ? firstDate : "วันนี้"}</dd>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <dt style={{ color: "#5B6476" }}>ราคารวมภาษีมูลค่าเพิ่ม 7%</dt>
            <dd style={{ margin: 0, fontWeight: 600, textAlign: "right" }}>
              {baht(price)} บาท (VAT {baht(vatOf(price))})
            </dd>
          </div>
        </dl>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", paddingTop: 16, borderTop: "1px solid rgba(15,27,51,.08)" }}>
          <b style={{ fontSize: 16 }}>ชำระวันนี้</b>
          <b style={{ fontFamily: "var(--font-display)", fontSize: 32 }}>฿{trial ? 0 : price}</b>
        </div>
        <details>
          <summary style={{ cursor: "pointer", fontSize: 14, fontWeight: 700, color: "#233C78" }}>มีโค้ดส่วนลด</summary>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <input className="fq-co-input" value={promo} onChange={(e) => setPromo(e.target.value.toUpperCase())} placeholder="กรอกโค้ด" aria-label="โค้ดส่วนลด" aria-describedby="co-promo-msg" />
            <button type="button" className="fa-btn ghost" style={{ flex: "none", height: 48 }} onClick={() => setPromoMsg(promo.trim() ? "ไม่พบโค้ดนี้ ตรวจตัวสะกดอีกครั้ง" : "กรอกโค้ดก่อน")}>
              ใช้โค้ด
            </button>
          </div>
          <p id="co-promo-msg" role="status" style={{ margin: promoMsg ? "8px 0 0" : 0, fontSize: 13, color: "#B4321F" }}>
            {promoMsg}
          </p>
        </details>
      </section>
      <section className="fq-co-perks" style={{ padding: 20, borderRadius: 24, background: "rgba(35,60,120,.06)", fontSize: 14, lineHeight: 1.7, color: "#33405A" }}>
        <b style={{ display: "block", marginBottom: 4, color: "#0F1B33" }}>ได้อะไรใน Pro</b>
        ข่าวสำคัญมากแบบเรียลไทม์, การวิเคราะห์และลำดับเหตุการณ์, Finance Wrap, หัวข้อไม่จำกัด, บันทึกข่าว, ไม่มีโฆษณา
      </section>
    </aside>
  );

  return (
    <div className="fq-co">
      <form onSubmit={submit} noValidate style={{ display: "flex", flexDirection: "column", gap: 20, minWidth: 0 }}>
        {declined && (
          <div role="alert" style={{ display: "flex", gap: 12, padding: "16px 18px", borderRadius: 20, background: "rgba(180,50,31,.08)", border: "1px solid rgba(180,50,31,.25)", color: "#8E2716" }}>
            <X size={20} strokeWidth={2.2} aria-hidden="true" style={{ flex: "none", marginTop: 2 }} />
            <span style={{ fontSize: 14, lineHeight: 1.6 }}>
              <b style={{ display: "block", fontSize: 15 }}>บัตรถูกปฏิเสธ</b>
              {declined}
            </span>
          </div>
        )}
        <section className="fq-co-card" style={card}>
          <div>
            <h1 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: 30, fontWeight: 700 }}>ชำระเงิน</h1>
            <p style={{ margin: "2px 0 0", fontSize: 15, color: "#4A5468" }}>
              บัญชี <b style={{ color: "#0F1B33" }}>{p.account}</b>
            </p>
          </div>
          <label style={lab}>
            อีเมลสำหรับรับใบเสร็จ
            <input className="fq-co-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" {...aria("email")} />
            {errFor("email")}
          </label>
          <fieldset style={{ margin: 0, padding: 0, border: 0, display: "flex", flexDirection: "column", gap: 12 }}>
            <legend style={{ padding: 0, marginBottom: 12, fontSize: 16, fontWeight: 700, color: "#0F1B33" }}>วิธีชำระเงิน</legend>
            <div role="radiogroup" aria-label="วิธีชำระเงิน" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {(
                [
                  ["card", "บัตรเครดิต / เดบิต", "ต่ออายุอัตโนมัติ ยกเลิกได้ทุกเมื่อ", "VISA  MC  JCB"],
                  ["promptpay", "PromptPay", "สแกน QR จ่ายเองทุกรอบ ไม่ตัดเงินอัตโนมัติ", "QR"],
                ] as const
              ).map(([k, t, d, logos]) => {
                const on = method === k;
                return (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    className="fq-pm"
                    onClick={() => {
                      setMethod(k);
                      setDeclined("");
                      setErr(null);
                    }}
                    style={on ? { border: "2px solid #233C78", boxShadow: "0 10px 24px rgba(35,60,120,.12)" } : { border: "2px solid rgba(15,27,51,.08)" }}
                  >
                    <span style={{ flex: "none", width: 22, height: 22, borderRadius: 999, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", border: `2px solid ${on ? "#233C78" : "#C3CAD6"}` }}>
                      <span style={{ width: 10, height: 10, borderRadius: 999, background: on ? "#233C78" : "transparent" }} />
                    </span>
                    <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
                      <b style={{ fontSize: 16 }}>{t}</b>
                      <span style={{ fontSize: 13, color: "#6B768C" }}>{d}</span>
                    </span>
                    <span aria-hidden="true" style={{ fontSize: 11, fontWeight: 700, color: "#8D97A8", whiteSpace: "pre" }}>
                      {logos}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>
          {isCard && p.hostedCard ? (
            <div className="fq-stripe-box" style={{ flexDirection: "row", gap: 14 }}>
              <span style={{ flex: "none", width: 44, height: 44, borderRadius: 14, background: "rgba(35,60,120,.08)", color: "#233C78", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <ShieldCheck size={20} aria-hidden="true" />
              </span>
              <span style={{ fontSize: 14, lineHeight: 1.65, color: "#33405A" }}>
                <b style={{ display: "block", fontSize: 15, color: "#0F1B33", marginBottom: 2 }}>กรอกบัตรในหน้าชำระเงินของ Stripe</b>
                หลังกดยืนยัน ระบบจะพาไปหน้าชำระเงินที่ปลอดภัยของ Stripe ข้อมูลบัตรส่งตรงถึง Stripe และไม่ผ่านเซิร์ฟเวอร์ของเรา
              </span>
            </div>
          ) : isCard ? (
            <div className="fq-stripe-box">
              {/* Stand-in for Stripe's Payment Element: in production mount <PaymentElement /> here; card data must never reach our server. */}
              <span style={{ fontSize: 12, color: "#8D97A8" }}>ช่องกรอกบัตรนี้คือ Stripe Payment Element (ข้อมูลบัตรส่งตรงถึง Stripe)</span>
              <label style={lab}>
                หมายเลขบัตร
                <span style={{ position: "relative", display: "block" }}>
                  <input className="fq-co-input" inputMode="numeric" autoComplete="cc-number" placeholder="1234 1234 1234 1234" value={num} onChange={(e) => setNum(fmtCard(e.target.value))} style={{ paddingRight: 140 }} {...aria("cardNumber")} />
                  <span aria-hidden="true" style={{ position: "absolute", right: 12, top: 13, display: "flex", gap: 4 }}>
                    <span style={logoChip}>VISA</span>
                    <span style={logoChip}>MC</span>
                    <span style={logoChip}>JCB</span>
                  </span>
                </span>
                {errFor("cardNumber")}
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <label style={lab}>
                  วันหมดอายุ
                  <input className="fq-co-input" inputMode="numeric" autoComplete="cc-exp" placeholder="MM / YY" value={exp} onChange={(e) => setExp(fmtExp(e.target.value))} {...aria("cardExp")} />
                  {errFor("cardExp")}
                </label>
                <label style={lab}>
                  CVC
                  <input className="fq-co-input" type="password" inputMode="numeric" autoComplete="cc-csc" placeholder="123" maxLength={4} value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, ""))} {...aria("cardCvc")} />
                  {errFor("cardCvc")}
                </label>
              </div>
              <label style={lab}>
                ชื่อบนบัตร
                <input className="fq-co-input" autoComplete="cc-name" value={name} onChange={(e) => setName(e.target.value.toUpperCase())} />
              </label>
              <span style={{ fontSize: 12, color: "#8D97A8" }}>โหมดทดสอบ: 4242 4242 4242 4242 ผ่าน, 4000 0000 0000 0002 ถูกปฏิเสธ</span>
            </div>
          ) : (
            <div className="fq-stripe-box" style={{ flexDirection: "row", gap: 14 }}>
              <span style={{ flex: "none", width: 44, height: 44, borderRadius: 14, background: "rgba(35,60,120,.08)", color: "#233C78", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Clock size={20} aria-hidden="true" />
              </span>
              <span style={{ fontSize: 14, lineHeight: 1.65, color: "#33405A" }}>
                <b style={{ display: "block", fontSize: 15, color: "#0F1B33", marginBottom: 2 }}>{trial ? "ไม่ต้องจ่ายวันนี้" : "สแกนจ่ายหลังกดยืนยัน"}</b>
                {trial
                  ? "ก่อนครบช่วงทดลองและทุกรอบต่ออายุ เราจะส่งใบแจ้งหนี้ทางอีเมลและในแอป ให้สแกน QR PromptPay จ่ายเอง ไม่มีการตัดเงินอัตโนมัติ ถ้าไม่จ่ายภายในกำหนด บัญชีจะกลับเป็น Free forever"
                  : "หลังกดยืนยัน ระบบจะแสดง QR PromptPay ให้สแกนจ่าย Pro จะเปิดใช้ทันทีที่ได้รับเงิน รอบต่อไปเราจะส่งใบแจ้งหนี้ให้สแกนจ่ายเอง"}
              </span>
            </div>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 16, paddingTop: 18, borderTop: "1px solid rgba(15,27,51,.08)" }}>
            <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
              <b id="co-tax-l" style={{ fontSize: 15 }}>ต้องการใบกำกับภาษีเต็มรูปแบบ</b>
              <span style={{ fontSize: 13, color: "#6B768C" }}>สำหรับบริษัทหรือผู้ที่ต้องการนำไปลดหย่อน</span>
            </span>
            <button type="button" role="switch" aria-checked={taxOn} aria-labelledby="co-tax-l" onClick={() => setTaxOn(!taxOn)} style={{ flex: "none", width: 52, height: 32, padding: 3, border: 0, borderRadius: 999, cursor: "pointer", background: taxOn ? "#233C78" : "#D5DBE6", transition: "background .2s" }}>
              <span style={{ display: "block", width: 26, height: 26, borderRadius: 999, background: "#FFFFFF", boxShadow: "0 2px 6px rgba(0,0,0,.2)", transform: taxOn ? "translateX(20px)" : "none", transition: "transform .2s" }} />
            </button>
          </div>
          {taxOn && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <label style={lab}>
                ชื่อบุคคลหรือบริษัท
                <input className="fq-co-input" placeholder="บริษัท ตัวอย่าง จำกัด" value={tax.name} onChange={(e) => setTax({ ...tax, name: e.target.value })} autoComplete="organization" {...aria("taxName")} />
                {errFor("taxName")}
              </label>
              <label style={lab}>
                เลขประจำตัวผู้เสียภาษี (13 หลัก)
                <input className="fq-co-input" inputMode="numeric" maxLength={13} placeholder="0105500000000" value={tax.taxId} onChange={(e) => setTax({ ...tax, taxId: e.target.value.replace(/\D/g, "") })} {...aria("taxId")} />
                {errFor("taxId")}
              </label>
              <div style={{ display: "grid", gridTemplateColumns: tax.branch === "head" ? "1fr" : "1fr 1fr", gap: 12 }}>
                <label style={lab}>
                  สำนักงาน
                  <select className="fq-co-input" value={tax.branch} onChange={(e) => setTax({ ...tax, branch: e.target.value })}>
                    <option value="head">สำนักงานใหญ่</option>
                    <option value="branch">สาขา</option>
                  </select>
                </label>
                {tax.branch !== "head" && (
                  <label style={lab}>
                    เลขที่สาขา
                    <input className="fq-co-input" inputMode="numeric" maxLength={5} placeholder="00001" value={tax.branchNo} onChange={(e) => setTax({ ...tax, branchNo: e.target.value.replace(/\D/g, "") })} />
                  </label>
                )}
              </div>
              <label style={lab}>
                ที่อยู่
                <textarea className="fq-co-input" rows={2} placeholder="เลขที่ ถนน แขวง เขต จังหวัด รหัสไปรษณีย์" value={tax.address} onChange={(e) => setTax({ ...tax, address: e.target.value })} autoComplete="street-address" {...aria("taxAddress")} />
                {errFor("taxAddress")}
              </label>
            </div>
          )}
        </section>
        <section className="fq-co-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <label style={{ display: "flex", alignItems: "flex-start", gap: 12, fontSize: 14, lineHeight: 1.65, color: "#33405A", cursor: "pointer" }}>
            <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); if (e.target.checked && err?.field === "consent") setErr(null); }} style={{ flex: "none", width: 20, height: 20, marginTop: 2, accentColor: "#233C78" }} {...aria("consent")} />
            <span>{consentText}</span>
          </label>
          {errFor("consent")}
          {err && !err.field && (
            <p role="alert" style={{ margin: 0, fontSize: 14, color: "#B4321F" }}>
              {err.message}
            </p>
          )}
          <button type="submit" className="fa-btn accent block" aria-disabled={!consent || busy} style={{ height: 58, fontSize: 17, opacity: consent ? 1 : 0.55, cursor: busy ? "progress" : consent ? "pointer" : "not-allowed" }}>
            {busy ? "กำลังดำเนินการ…" : cta}
          </button>
          <p style={{ margin: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 13, color: "#6B768C", textAlign: "center" }}>
            <ShieldCheck size={15} aria-hidden="true" style={{ flex: "none" }} />
            FINQUETT ไม่เก็บหมายเลขบัตรของคุณ การชำระเงินดำเนินการโดย Stripe
          </p>
        </section>
      </form>
      {summary}
    </div>
  );
}
