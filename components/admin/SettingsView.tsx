"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/Switch";
import { Field, PageHead, Panel } from "@/components/admin/Bits";
import { usePreview } from "@/components/admin/AdminUi";
import { useAdminAction } from "@/lib/admin/client";
import type { AppSettings } from "@/lib/admin/types";

const FLAGS: { key: keyof AppSettings["flags"]; label: string; hint: string }[] = [
  { key: "realtimeNews", label: "ข่าวสำคัญมากแบบเรียลไทม์", hint: "เฉพาะ Pro" },
  { key: "financeWrap", label: "Finance Wrap", hint: "รายสัปดาห์และรายเดือน" },
  { key: "adsForFree", label: "โฆษณาสำหรับ Free", hint: "ปิดแล้วผู้ใช้ฟรีจะไม่เห็นการ์ดโฆษณา" },
  { key: "askAi", label: "ถาม AI", hint: "ทั้งในหน้าแรกและในข่าว" },
  { key: "signupOpen", label: "เปิดรับสมัคร", hint: "ปิดแล้วคนใหม่สมัครไม่ได้" },
  { key: "maintenanceMode", label: "โหมดปิดปรับปรุง", hint: "แอปผู้ใช้จะขึ้นหน้าปิดปรับปรุง" },
];

export function SettingsView({ settings }: { settings: AppSettings }) {
  const [form, setForm] = useState(settings);
  const { notify, dialog } = usePreview();
  const act = useAdminAction(notify);

  return (
    <>
      <PageHead title="ตั้งค่าระบบ" lede="ราคา Pro เพดานของแต่ละแพ็กเกจ และสวิตช์ฟีเจอร์ ค่าถาม AI ของ Free ยังเป็นค่าตั้งต้นสำหรับทดลองระบบ">
        <button
          type="button"
          className="adm-btn primary"
          onClick={() => void act("settings.save", { settings: form }, { ok: "บันทึกค่าแล้ว", mock: "บันทึกค่าในหน้านี้แล้ว รีเฟรชแล้วกลับเป็นค่าตัวอย่าง" })}
        >
          บันทึก
        </button>
      </PageHead>
      <div className="adm-grid-2">
        <Panel title="ราคา Pro">
          <div className="adm-stack">
            <Field label="รายเดือน (บาท)">
              <input className="adm-input" inputMode="numeric" value={form.prices.monthly} onChange={(e) => setForm({ ...form, prices: { ...form.prices, monthly: Number(e.target.value) } })} />
            </Field>
            <Field label="รายปี (บาท)">
              <input className="adm-input" inputMode="numeric" value={form.prices.yearly} onChange={(e) => setForm({ ...form, prices: { ...form.prices, yearly: Number(e.target.value) } })} />
            </Field>
            <Field label="วันทดลองฟรี">
              <input className="adm-input" inputMode="numeric" value={form.prices.trialDays} onChange={(e) => setForm({ ...form, prices: { ...form.prices, trialDays: Number(e.target.value) } })} />
            </Field>
          </div>
        </Panel>
        <Panel title="เพดาน Free">
          <div className="adm-stack">
            <Field label="จำนวนหมวดที่ติดตาม (จาก 8)">
              <input className="adm-input" inputMode="numeric" value={form.limits.free.topics} onChange={(e) => setForm({ ...form, limits: { ...form.limits, free: { ...form.limits.free, topics: Number(e.target.value) } } })} />
            </Field>
            <Field label="ย้อนข่าวได้กี่วัน">
              <input className="adm-input" inputMode="numeric" value={form.limits.free.historyDays} onChange={(e) => setForm({ ...form, limits: { ...form.limits, free: { ...form.limits.free, historyDays: Number(e.target.value) } } })} />
            </Field>
            <Field label="ถาม AI ได้กี่ครั้งต่อวัน">
              <input className="adm-input" inputMode="numeric" value={form.limits.free.askPerDay} onChange={(e) => setForm({ ...form, limits: { ...form.limits, free: { ...form.limits.free, askPerDay: Number(e.target.value) } } })} />
            </Field>
            <p className="adm-note">Pro ไม่จำกัดหัวข้อ ย้อนข่าวได้ทั้งหมด และไม่จำกัดจำนวนครั้งที่ถาม AI</p>
          </div>
        </Panel>
      </div>
      <Panel title="สวิตช์ฟีเจอร์">
        <div className="adm-stack">
          {FLAGS.map((flag) => (
            <div key={flag.key} className="adm-linkrow">
              <span>
                <b>{flag.label}</b>
                <div className="adm-muted">{flag.hint}</div>
              </span>
              <Switch label={flag.label} on={form.flags[flag.key]} onChange={(on) => setForm({ ...form, flags: { ...form.flags, [flag.key]: on } })} />
            </div>
          ))}
        </div>
      </Panel>
      {dialog}
    </>
  );
}
