"use client";

import Link from "next/link";
import { useState } from "react";
import { Switch } from "@/components/ui/Switch";
import { Badge, PageHead, Panel } from "@/components/admin/Bits";
import { NewsNav } from "@/components/admin/NewsNav";
import { usePreview } from "@/components/admin/AdminUi";
import { useAdminAction } from "@/lib/admin/client";
import { addCalendarDays, bkkDateKey, bkkParts, thaiShort } from "@/lib/admin/format";
import { placeOnNextSlot } from "@/lib/admin/news-flow";
import type { NewsDesk } from "@/lib/admin/queries";
import type { AdminNewsItem, NewsCategory } from "@/lib/admin/types";

function hhmm(iso: string) {
  const p = bkkParts(iso);
  return `${p.hour}:${p.minute}`;
}

export function NewsSchedule({ desk }: { desk: NewsDesk }) {
  const [categories, setCategories] = useState<NewsCategory[]>(desk.categories);
  const [news, setNews] = useState<AdminNewsItem[]>(desk.news);
  const [draftSlot, setDraftSlot] = useState<Record<string, string>>({});
  const { notify, dialog } = usePreview();
  const act = useAdminAction(notify);
  const start = bkkDateKey(desk.now);
  const days = Array.from({ length: 7 }, (_, i) => addCalendarDays(start, i));

  function itemsFor(catId: string, day: string, slot: string) {
    return news.filter((n) => n.categoryId === catId && n.scheduledFor && bkkDateKey(n.scheduledFor) === day && hhmm(n.scheduledFor) === slot);
  }

  return (
    <>
      <PageHead title="ตารางเผยแพร่" lede="แต่ละหมวดมีสล็อตของตัวเอง ข่าวที่สรุปแล้วจะตกเข้าสล็อตถัดไปเอง เปิดบังคับตรวจเฉพาะหมวดที่ยกเว้น" />
      <NewsNav />
      <Panel title="7 วันข้างหน้า">
        <div className="adm-week-wrap">
          <div className="adm-week">
            <div className="adm-week-row">
              <div className="adm-day">หมวด</div>
              {days.map((d) => (
                <div key={d} className="adm-day">
                  {thaiShort(d)}
                </div>
              ))}
            </div>
            {categories.map((cat) => (
              <div key={cat.id} className="adm-week-row">
                <div>
                  <b>{cat.nameTh}</b>
                  <div className="adm-note">{cat.requireReview ? "บังคับตรวจ" : cat.slots.join(" · ")}</div>
                </div>
                {days.map((day) => (
                  <div key={day} className="adm-cell">
                    {cat.slots.map((slot) => {
                      const found = itemsFor(cat.id, day, slot);
                      return (
                        <div key={slot}>
                          <span className="adm-muted">{slot}</span>
                          {found.map((n) => (
                            <Link key={n.id} href={`/admin/news/${n.id}`} className={`adm-pill${n.status === "published" ? " live" : ""}${n.status === "hidden" ? " hold" : ""}`}>
                              {n.pinned ? "ปักหมุด · " : ""}
                              {n.headline || n.originalTitle}
                            </Link>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </Panel>
      <Panel title="สล็อตและข้อยกเว้นการตรวจ">
        <div className="adm-stack">
          {categories.map((cat) => (
            <article key={cat.id} className="adm-linkrow" style={{ alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <b>{cat.nameTh}</b>
                <p className="adm-note">{cat.description}</p>
                <div className="adm-checks" style={{ marginTop: 8 }}>
                  {cat.slots.map((slot) => (
                    <span key={slot} className="adm-check on">
                      {slot}
                      <button
                        type="button"
                        className="adm-btn ghost"
                        aria-label={`เอาสล็อต ${slot} ของ ${cat.nameTh} ออก`}
                        onClick={async () => {
                          const slots = cat.slots.filter((s) => s !== slot);
                          if (await act("category.update", { id: cat.id, slots }, { ok: `เอาสล็อต ${slot} ออกแล้ว` }))
                            setCategories((list) => list.map((c) => (c.id === cat.id ? { ...c, slots } : c)));
                        }}
                        disabled={cat.slots.length <= 1}
                      >
                        เอาออก
                      </button>
                    </span>
                  ))}
                </div>
                <form
                  className="adm-inline"
                  style={{ marginTop: 8 }}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const value = (draftSlot[cat.id] ?? "").trim();
                    if (!/^\d{2}:\d{2}$/.test(value)) {
                      notify("ใส่เวลาเป็น HH:mm เช่น 12:00");
                      return;
                    }
                    if (!(await act("category.update", { id: cat.id, slots: [...cat.slots, value] }, { ok: "เพิ่มสล็อตแล้ว" }))) return;
                    setCategories((list) => list.map((c) => (c.id === cat.id && !c.slots.includes(value) ? { ...c, slots: [...c.slots, value].sort() } : c)));
                    setDraftSlot((d) => ({ ...d, [cat.id]: "" }));
                  }}
                >
                  <input className="adm-input" style={{ maxWidth: 140 }} placeholder="HH:mm" aria-label={`เพิ่มสล็อตของ ${cat.nameTh}`} value={draftSlot[cat.id] ?? ""} onChange={(e) => setDraftSlot((d) => ({ ...d, [cat.id]: e.target.value }))} />
                  <button type="submit" className="adm-btn ghost">
                    เพิ่มสล็อต
                  </button>
                </form>
              </div>
              <div>
                <Switch
                  label={`บังคับตรวจก่อนเผยแพร่หมวด ${cat.nameTh}`}
                  on={cat.requireReview}
                  onChange={async (on) => {
                    const msg = on ? "เปิดบังคับตรวจแล้ว ข่าวที่ยังไม่เข้าสล็อตจะถูกพักไว้" : "ปิดบังคับตรวจแล้ว ข่าวที่รอตรวจถูกส่งเข้าสล็อตถัดไป";
                    const nextCats = categories.map((c) => (c.id === cat.id ? { ...c, requireReview: on } : c));
                    const moved = news
                      .filter((n) => n.categoryId === cat.id && n.status === (on ? "summarized" : "needs_review"))
                      .map((n) => (on ? { ...n, status: "needs_review" as const, scheduledFor: null, autoScheduled: false } : placeOnNextSlot(n, nextCats, Date.now(), true)));
                    if (!(await act("category.update", { id: cat.id, requireReview: on }, { ok: msg }))) return;
                    if (moved.length) {
                      await act("news.updateMany", { label: on ? "พักข่าวรอตรวจ" : "ส่งข่าวที่รอตรวจเข้าสล็อต", items: moved.map((n) => ({ id: n.id, patch: { status: n.status, scheduledFor: n.scheduledFor, autoScheduled: n.autoScheduled } })) }, { ok: msg });
                    }
                    setCategories(nextCats);
                    const byId = new Map(moved.map((n) => [n.id, n]));
                    setNews((list) => list.map((n) => byId.get(n.id) ?? n));
                  }}
                />
                <div className="adm-note">{cat.requireReview ? <Badge tone="warn">บังคับตรวจ</Badge> : <Badge tone="good">อัตโนมัติ</Badge>}</div>
              </div>
            </article>
          ))}
        </div>
      </Panel>
      {dialog}
    </>
  );
}
