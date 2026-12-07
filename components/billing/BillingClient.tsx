"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { invoiceNo, invoicesFor, nextBillingDate, PLAN_NAME, PLAN_PER, PRICE, baht, thaiDate, type Invoice, type Subscription, type TaxProfile } from "@/lib/api/billing";
import { load, save } from "@/lib/client-store";
import { Modal } from "./Modal";

const panel: React.CSSProperties = { padding: 22, borderRadius: 24, background: "#FFFFFF", border: "1px solid rgba(15,27,51,.06)", boxShadow: "0 6px 18px rgba(35,60,120,.06)" };
const pill = (bg: string, fg: string): React.CSSProperties => ({ display: "inline-block", height: 24, padding: "0 10px", borderRadius: 999, background: bg, color: fg, fontSize: 12, fontWeight: 700, lineHeight: "24px", whiteSpace: "nowrap" });
const linkBtn: React.CSSProperties = { border: 0, background: "transparent", padding: 0, color: "#233C78", font: "inherit", fontSize: 14, fontWeight: 700, cursor: "pointer", textDecoration: "underline" };
const lab: React.CSSProperties = { display: "flex", flexDirection: "column", gap: 6, fontSize: 13, fontWeight: 600, color: "#33405A" };
const td: React.CSSProperties = { padding: "14px 12px", borderTop: "1px solid rgba(15,27,51,.06)" };

type TaxForm = Omit<TaxProfile, "userId">;

export function BillingClient({ initial, nickname, openChange, history }: { initial: Subscription; nickname: string; openChange?: boolean; history?: Invoice[] }) {
  const router = useRouter();
  const [sub, setSub] = useState(initial);
  const [dlg, setDlg] = useState<"" | "cancel" | "method" | "tax">(openChange ? "method" : "");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("");
  const [tax, setTax] = useState<TaxForm | null>(null);
  const close = useCallback(() => setDlg(""), []);

  useEffect(() => setTax(load<TaxForm | null>("tax_profile", null)), []);

  async function act(action: string, extra: object = {}) {
    setBusy(true);
    try {
      const r = await fetch("/api/billing/manage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...extra }) });
      const j = await r.json();
      if (j.ok && j.redirect) {
        window.location.href = j.redirect;
        return j;
      }
      if (j.ok) {
        setSub(j.sub);
        router.refresh();
      }
      setBusy(false);
      return j;
    } catch {
      setBusy(false);
      return { ok: false, message: "เชื่อมต่อไม่ได้ ลองอีกครั้ง" };
    }
  }

  const trial = sub.status === "trialing";
  const due = thaiDate(nextBillingDate(sub));
  const pp = sub.collection === "invoice";
  const otherPlan = sub.plan === "pro_yearly" ? "pro_monthly" : "pro_yearly";
  const statusLine = sub.cancelAtPeriodEnd
    ? `ยกเลิกแล้ว ใช้ได้ถึง ${due}`
    : trial
      ? `ทดลองใช้ฟรีถึง ${due} จากนั้น${pp ? "ส่งใบแจ้งหนี้ให้สแกนจ่าย" : "ตัดเงินอัตโนมัติ"}`
      : sub.status === "past_due"
        ? `เลยกำหนดชำระ ใช้ Pro ต่อได้อีก 3 วัน`
        : `ต่ออายุ ${due}${pp ? " (สแกนจ่ายเอง)" : ""}`;
  const invoices = history ?? invoicesFor(sub);

  return (
    <div className="fq-cols">
      <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
        {sub.cancelAtPeriodEnd && (
          <div role="status" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 14, padding: "16px 18px", borderRadius: 18, background: "rgba(232,123,53,.12)", color: "#8A4113" }}>
            <span style={{ flex: "1 1 260px", fontSize: 14, lineHeight: 1.6 }}>
              <b style={{ display: "block", fontSize: 15 }}>ยกเลิกแพ็กเกจแล้ว</b>ใช้ Pro ได้ถึง {due} จากนั้นบัญชีจะกลับเป็น Free forever และจะไม่มีการตัดเงิน
            </span>
            <button type="button" disabled={busy} onClick={() => act("resume")} style={{ flex: "none", height: 42, padding: "0 16px", borderRadius: 12, border: 0, background: "#233C78", color: "#FFFFFF", font: "inherit", fontWeight: 700, cursor: "pointer" }}>
              กลับมาใช้ต่อ
            </button>
          </div>
        )}
        <section style={{ position: "relative", overflow: "hidden", padding: 26, borderRadius: 28, background: "radial-gradient(60% 70% at 100% 0%, rgba(232,123,53,.4), transparent 70%), linear-gradient(150deg, #2C4A8F, #0B1A38)", color: "#FFFFFF" }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
            <div>
              <span style={{ fontSize: 13, color: "#C9D4EC" }}>แพ็กเกจปัจจุบัน</span>
              <h2 style={{ margin: "4px 0 6px", fontFamily: "var(--font-display)", fontSize: 28 }}>Pro {PLAN_NAME[sub.plan]}</h2>
              <span style={{ fontSize: 15, color: "#E3E9F6" }}>{statusLine}</span>
            </div>
            <b style={{ fontFamily: "var(--font-display)", fontSize: 28, whiteSpace: "nowrap" }}>
              {PRICE[sub.plan]} <span style={{ fontSize: 15, fontWeight: 600 }}>{PLAN_PER[sub.plan]}</span>
            </b>
          </div>
          {!sub.cancelAtPeriodEnd && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
              <button type="button" disabled={busy} onClick={() => act(sub.nextPlan ? "unswitch" : "switch")} style={{ height: 44, padding: "0 16px", borderRadius: 12, border: 0, background: "#FFFFFF", color: "#233C78", font: "inherit", fontWeight: 700, cursor: "pointer" }}>
                {sub.nextPlan ? "ยกเลิกการเปลี่ยนรอบบิล" : `เปลี่ยนเป็น${PLAN_NAME[otherPlan]}`}
              </button>
              <button type="button" onClick={() => setDlg("cancel")} style={{ height: 44, padding: "0 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,.35)", background: "transparent", color: "#FFFFFF", font: "inherit", fontWeight: 600, cursor: "pointer" }}>
                ยกเลิกแพ็กเกจ
              </button>
            </div>
          )}
          {sub.nextPlan && !sub.cancelAtPeriodEnd && (
            <p role="status" style={{ margin: "14px 0 0", fontSize: 13, color: "#FFD2B3" }}>
              เปลี่ยนเป็น{PLAN_NAME[sub.nextPlan]} {PRICE[sub.nextPlan]} บาท มีผลเมื่อครบรอบปัจจุบัน ({due})
            </p>
          )}
        </section>

        <section style={panel}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>วิธีชำระเงิน</h2>
            <button type="button" style={linkBtn} onClick={() => setDlg("method")}>เปลี่ยน</button>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 18, background: "#F3F6FB" }}>
            <span aria-hidden="true" style={{ flex: "none", width: 46, height: 22, borderRadius: 5, border: "1.5px dashed #AEB9CF", fontSize: 7, fontWeight: 700, color: "#8D97A8", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              {pp ? "QR" : (sub.card?.brand ?? "CARD").toUpperCase().slice(0, 4)}
            </span>
            <span style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
              <b style={{ fontSize: 15 }}>{pp ? "PromptPay" : `${sub.card?.brand ?? "บัตร"} ลงท้าย ${sub.card?.last4 ?? "••••"}`}</b>
              <span style={{ fontSize: 13, color: "#6B768C" }}>{pp ? "สแกน QR จ่ายเองทุกรอบ ไม่ตัดเงินอัตโนมัติ" : `หมดอายุ ${sub.card?.exp ?? "–"}, ตัดเงินอัตโนมัติ`}</span>
            </span>
            <span style={pill("rgba(30,122,76,.1)", "#1E7A4C")}>ใช้งานอยู่</span>
          </div>
          <p style={{ margin: "12px 0 0", fontSize: 13, lineHeight: 1.6, color: "#6B768C" }}>
            {pp ? "อยากให้ตัดเงินอัตโนมัติ เปลี่ยนเป็นบัตรได้ที่ปุ่มเปลี่ยน" : "อยากจ่ายด้วย PromptPay แทน เปลี่ยนได้ที่ปุ่มเปลี่ยน ระบบจะส่งใบแจ้งหนี้ให้สแกนจ่ายเองทุกรอบ"}
          </p>
        </section>

        <section style={panel}>
          <h2 style={{ margin: "0 0 6px", fontSize: 17, fontWeight: 700 }}>ใบเสร็จและใบแจ้งหนี้</h2>
          <div style={{ overflowX: "auto" }}>
            <table className="fq-bill-table" style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead>
                <tr style={{ textAlign: "left", color: "#6B768C", fontSize: 13 }}>
                  <th scope="col" style={{ padding: "10px 12px", fontWeight: 600 }}>วันที่</th>
                  <th scope="col" style={{ padding: "10px 12px", fontWeight: 600 }}>รายการ</th>
                  <th scope="col" style={{ padding: "10px 12px", fontWeight: 600, textAlign: "right" }}>บาท</th>
                  <th scope="col" style={{ padding: "10px 12px", fontWeight: 600 }}>สถานะ</th>
                  <th scope="col" style={{ padding: "10px 12px" }}><span className="sr-only">ไฟล์</span></th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((v) => (
                  <tr key={v.id}>
                    <td style={{ ...td, whiteSpace: "nowrap" }}>{thaiDate(v.date)}</td>
                    <td style={td}>{v.label}</td>
                    <td style={{ ...td, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{baht(v.amount)}</td>
                    <td style={td}>{v.status === "paid" ? <span style={pill("rgba(30,122,76,.1)", "#1E7A4C")}>สำเร็จ</span> : <span style={pill("rgba(35,60,120,.08)", "#233C78")}>{pp ? "รอชำระ" : "รอตัดเงิน"}</span>}</td>
                    <td style={{ ...td, textAlign: "right" }}>
                      {v.status === "paid" ? (
                        <button type="button" style={linkBtn} onClick={() => setMsg("ใบเสร็จ PDF จาก Stripe จะเปิดที่นี่เมื่อเชื่อมระบบชำระเงินจริง")}>ใบเสร็จ</button>
                      ) : pp ? (
                        <Link href={`/checkout/promptpay/${invoiceNo(sub)}`} style={{ color: "#233C78", fontWeight: 700 }}>สแกนจ่าย</Link>
                      ) : (
                        <span aria-label="ยังไม่มีไฟล์" style={{ color: "#AEB6C4" }}>–</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p role="status" style={{ margin: msg ? "10px 0 0" : 0, fontSize: 13, color: "#5B6476" }}>{msg}</p>
        </section>
      </div>

      <aside style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <section style={{ ...panel, padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>ข้อมูลใบกำกับภาษี</h2>
            <button type="button" style={{ ...linkBtn, textDecoration: "none" }} onClick={() => setDlg("tax")}>แก้ไข</button>
          </div>
          {tax ? (
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: "#4A5468" }}>
              <b style={{ color: "#0F1B33" }}>{tax.name}</b>
              <br />
              เลขผู้เสียภาษี {tax.taxId}, {tax.branch === "head" ? "สำนักงานใหญ่" : `สาขา ${tax.branch}`}
              <br />
              {tax.address}
            </p>
          ) : (
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: "#4A5468" }}>
              ยังไม่ได้ระบุ ใบเสร็จจะออกในชื่อ {nickname}{sub.email ? ` (${sub.email})` : ""} เพิ่มชื่อบริษัทและเลขผู้เสียภาษีได้ เพื่อรับใบกำกับภาษีเต็มรูปแบบ
            </p>
          )}
        </section>
        <section style={{ padding: 20, borderRadius: 24, background: "rgba(35,60,120,.06)", fontSize: 14, lineHeight: 1.7, color: "#33405A" }}>
          <b style={{ display: "block", marginBottom: 6, color: "#0F1B33" }}>สมัครผ่านแอปมือถือ?</b>
          ถ้าสมัคร Pro ผ่าน App Store หรือ Google Play ให้จัดการหรือยกเลิกที่การตั้งค่าของร้านค้านั้น หน้านี้จัดการได้เฉพาะการสมัครผ่านเว็บ
        </section>
      </aside>

      {dlg === "cancel" && (
        <Modal title="ยกเลิก Pro?" onClose={close}>
          <p style={{ margin: "0 0 14px", fontSize: 15, lineHeight: 1.7, color: "#4A5468" }}>
            คุณยังใช้ Pro ได้ถึง <b>{due}</b> หลังจากนั้นจะกลับเป็น Free forever และจะไม่มีการตัดเงิน
          </p>
          <ul style={{ margin: "0 0 16px", padding: "14px 16px 14px 34px", borderRadius: 16, background: "#F3F6FB", fontSize: 14, lineHeight: 1.9, color: "#33405A" }}>
            <li>หมวดที่ติดตามจะเหลือ 3 หมวดแรกที่เลือก</li>
            <li>การวิเคราะห์และลำดับเหตุการณ์จะถูกล็อก</li>
            <li>ข่าวที่บันทึกไว้ยังอยู่ แต่เปิดดูได้เมื่อกลับมาใช้ Pro</li>
          </ul>
          <label style={{ ...lab, marginBottom: 18 }}>
            เหตุผลที่ยกเลิก (ไม่บังคับ)
            <select className="fq-co-input" value={reason} onChange={(e) => setReason(e.target.value)}>
              <option value="">เลือกเหตุผล</option>
              <option>ราคาสูงเกินไป</option>
              <option>ไม่ค่อยได้ใช้</option>
              <option>ข่าวไม่ตรงความสนใจ</option>
              <option>อื่นๆ</option>
            </select>
          </label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button type="button" className="fa-btn primary" style={{ flex: "1 1 160px" }} onClick={close}>ใช้ Pro ต่อ</button>
            <button
              type="button"
              className="fa-btn ghost"
              style={{ flex: "1 1 160px", color: "#B4321F" }}
              disabled={busy}
              onClick={async () => {
                await act("cancel", { reason });
                close();
              }}
            >
              ยืนยันยกเลิก
            </button>
          </div>
        </Modal>
      )}
      {dlg === "method" && <MethodDialog current={pp ? "promptpay" : "card"} onClose={close} onSave={(body) => act("method", body)} />}
      {dlg === "tax" && (
        <TaxDialog
          initial={tax}
          onClose={close}
          onSave={(t) => {
            setTax(t);
            save("tax_profile", t);
            close();
          }}
        />
      )}
    </div>
  );
}

function MethodDialog({ current, onClose, onSave }: { current: "card" | "promptpay"; onClose: () => void; onSave: (b: object) => Promise<{ ok: boolean; message?: string }> }) {
  const [m, setM] = useState<"card" | "promptpay">(current === "card" ? "promptpay" : "card");
  const [num, setNum] = useState("");
  const [exp, setExp] = useState("");
  const [cvc, setCvc] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Modal title="เปลี่ยนวิธีชำระเงิน" onClose={onClose}>
      <p style={{ margin: "0 0 14px", fontSize: 14, lineHeight: 1.6, color: "#4A5468" }}>มีผลกับรอบบิลถัดไป ไม่มีการตัดเงินตอนนี้</p>
      <div role="radiogroup" aria-label="วิธีชำระเงิน" style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
        {(
          [
            ["card", "บัตรเครดิต / เดบิต", "ต่ออายุอัตโนมัติ"],
            ["promptpay", "PromptPay", "ส่งใบแจ้งหนี้ให้สแกนจ่ายเองทุกรอบ"],
          ] as const
        ).map(([k, t, d]) => {
          const on = m === k;
          return (
            <button key={k} type="button" role="radio" aria-checked={on} className="fq-pm" onClick={() => setM(k)} style={on ? { border: "2px solid #233C78" } : { border: "2px solid rgba(15,27,51,.08)" }}>
              <span style={{ flex: "none", width: 20, height: 20, borderRadius: 999, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", border: `2px solid ${on ? "#233C78" : "#C3CAD6"}` }}>
                <span style={{ width: 9, height: 9, borderRadius: 999, background: on ? "#233C78" : "transparent" }} />
              </span>
              <span style={{ display: "flex", flexDirection: "column" }}>
                <b style={{ fontSize: 15 }}>{t}</b>
                <span style={{ fontSize: 13, color: "#6B768C" }}>{d}</span>
              </span>
            </button>
          );
        })}
      </div>
      {m === "card" && (
        <div className="fq-stripe-box" style={{ marginBottom: 14 }}>
          <span style={{ fontSize: 12, color: "#8D97A8" }}>Stripe Payment Element (ข้อมูลบัตรส่งตรงถึง Stripe)</span>
          <label style={lab}>
            หมายเลขบัตร
            <input className="fq-co-input" inputMode="numeric" autoComplete="cc-number" placeholder="4242 4242 4242 4242" value={num} onChange={(e) => setNum(e.target.value.replace(/[^\d ]/g, "").slice(0, 19))} />
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label style={lab}>
              วันหมดอายุ
              <input className="fq-co-input" inputMode="numeric" autoComplete="cc-exp" placeholder="MM / YY" value={exp} onChange={(e) => setExp(e.target.value.slice(0, 7))} />
            </label>
            <label style={lab}>
              CVC
              <input className="fq-co-input" type="password" inputMode="numeric" autoComplete="cc-csc" placeholder="123" maxLength={4} value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, ""))} />
            </label>
          </div>
        </div>
      )}
      {err && (
        <p role="alert" style={{ margin: "0 0 12px", fontSize: 14, color: "#B4321F" }}>
          {err}
        </p>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <button
          type="button"
          className="fa-btn primary"
          style={{ flex: "1 1 160px" }}
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setErr("");
            const r = await onSave(m === "card" ? { method: "card", card: { number: num, exp, cvc, name: "" } } : { method: "promptpay" });
            setBusy(false);
            if (r.ok) onClose();
            else setErr(r.message ?? "บันทึกไม่ได้ ลองอีกครั้ง");
          }}
        >
          บันทึก
        </button>
        <button type="button" className="fa-btn ghost" style={{ flex: "1 1 120px" }} onClick={onClose}>ยกเลิก</button>
      </div>
    </Modal>
  );
}

function TaxDialog({ initial, onClose, onSave }: { initial: TaxForm | null; onClose: () => void; onSave: (t: TaxForm) => void }) {
  const [t, setT] = useState<TaxForm>(initial ?? { name: "", taxId: "", branch: "head", address: "" });
  const [err, setErr] = useState("");
  return (
    <Modal title="ข้อมูลใบกำกับภาษี" onClose={onClose}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!t.name.trim()) return setErr("ใส่ชื่อบุคคลหรือบริษัท");
          if (!/^\d{13}$/.test(t.taxId)) return setErr("เลขผู้เสียภาษีต้องมี 13 หลัก");
          if (!t.address.trim()) return setErr("ใส่ที่อยู่");
          onSave(t);
        }}
        style={{ display: "flex", flexDirection: "column", gap: 14 }}
      >
        <p style={{ margin: 0, fontSize: 14, color: "#4A5468" }}>ใช้กับใบเสร็จรอบถัดไป ใบกำกับภาษีเต็มรูปแบบออกได้เฉพาะการสมัครผ่านเว็บ</p>
        <label style={lab}>
          ชื่อบุคคลหรือบริษัท
          <input className="fq-co-input" value={t.name} onChange={(e) => setT({ ...t, name: e.target.value })} placeholder="บริษัท ตัวอย่าง จำกัด" />
        </label>
        <label style={lab}>
          เลขประจำตัวผู้เสียภาษี (13 หลัก)
          <input className="fq-co-input" inputMode="numeric" maxLength={13} value={t.taxId} onChange={(e) => setT({ ...t, taxId: e.target.value.replace(/\D/g, "") })} placeholder="0105500000000" />
        </label>
        <label style={lab}>
          สำนักงาน
          <select className="fq-co-input" value={t.branch === "head" ? "head" : "branch"} onChange={(e) => setT({ ...t, branch: e.target.value === "head" ? "head" : "00001" })}>
            <option value="head">สำนักงานใหญ่</option>
            <option value="branch">สาขา</option>
          </select>
        </label>
        {t.branch !== "head" && (
          <label style={lab}>
            เลขที่สาขา
            <input className="fq-co-input" inputMode="numeric" maxLength={5} value={t.branch} onChange={(e) => setT({ ...t, branch: e.target.value.replace(/\D/g, "") })} />
          </label>
        )}
        <label style={lab}>
          ที่อยู่
          <textarea className="fq-co-input" rows={2} value={t.address} onChange={(e) => setT({ ...t, address: e.target.value })} placeholder="เลขที่ ถนน แขวง เขต จังหวัด รหัสไปรษณีย์" />
        </label>
        {err && (
          <p role="alert" style={{ margin: 0, fontSize: 14, color: "#B4321F" }}>
            {err}
          </p>
        )}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <button type="submit" className="fa-btn primary" style={{ flex: "1 1 160px" }}>บันทึก</button>
          <button type="button" className="fa-btn ghost" style={{ flex: "1 1 120px" }} onClick={onClose}>ยกเลิก</button>
        </div>
      </form>
    </Modal>
  );
}
