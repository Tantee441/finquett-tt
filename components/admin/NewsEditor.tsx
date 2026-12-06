"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePreview } from "@/components/admin/AdminUi";
import { Badge, Field, PageHead, Panel } from "@/components/admin/Bits";
import { NewsNav } from "@/components/admin/NewsNav";
import { addCalendarDays, bkkDateKey, bkkParts, thaiStamp } from "@/lib/admin/format";
import { CHANNEL_LABEL, NEWS_FLOW, NEWS_STATUS_LABEL, toneForNews } from "@/lib/admin/labels";
import { applySummary, categoryOf, hideItem, placeOnNextSlot, requiresReview, sourceOf } from "@/lib/admin/news-flow";
import type { NewsDesk } from "@/lib/admin/queries";
import type { AdminNewsItem, Channel } from "@/lib/admin/types";

export function NewsEditor({ desk, itemId }: { desk: NewsDesk; itemId: string }) {
  const seed = desk.news.find((n) => n.id === itemId);
  const [item, setItem] = useState<AdminNewsItem>(seed!);
  const [points, setPoints] = useState(item.keyPoints.join("\n"));
  const [day, setDay] = useState(item.scheduledFor ? bkkDateKey(item.scheduledFor) : bkkDateKey(desk.now));
  const [slot, setSlot] = useState(item.scheduledFor ? `${bkkParts(item.scheduledFor).hour}:${bkkParts(item.scheduledFor).minute}` : "18:00");
  const { confirm, notify, dialog } = usePreview();
  const nowMs = Date.parse(desk.now);
  const cat = categoryOf(desk.categories, item.categoryId);
  const src = sourceOf(desk.sources, item.sourceId);
  const topics = desk.topics.filter((t) => t.groupId === item.categoryId);
  const review = requiresReview(desk.categories, desk.sources, item);
  const slots = cat?.slots ?? ["18:00"];
  const flowIndex = NEWS_FLOW.indexOf(item.status as (typeof NEWS_FLOW)[number]);

  const previewSlot = useMemo(() => placeOnNextSlot({ ...item, summary: item.summary || item.draftSummary }, desk.categories, nowMs, true).scheduledFor, [item, desk.categories, nowMs]);

  function saveText() {
    setItem((cur) => ({ ...cur, keyPoints: points.split("\n").map((p) => p.trim()).filter(Boolean) }));
    notify("เก็บหัวข้อและสรุปไว้ในหน้านี้แล้ว");
  }

  function toggleChannel(ch: Channel) {
    setItem((cur) => ({ ...cur, channels: cur.channels.includes(ch) ? cur.channels.filter((c) => c !== ch) : [...cur.channels, ch] }));
  }

  return (
    <>
      <PageHead title={item.headline || item.originalTitle} lede="แก้ได้ทุกตอนโดยไม่ต้องรอคิวอนุมัติ ถ้าไม่แตะ ระบบจะพาข่าวเข้าสล็อตของหมวดเอง">
        <Link className="adm-btn ghost" href="/admin/news/items">
          กลับรายการ
        </Link>
      </PageHead>
      <NewsNav />
      <div className="adm-flow">
        {NEWS_FLOW.map((status, i) => (
          <article key={status} style={flowIndex === i ? { outline: "2px solid #233C78" } : undefined}>
            <b>{i + 1}</b>
            <span>{NEWS_STATUS_LABEL[status]}</span>
          </article>
        ))}
      </div>
      <p className="adm-note" style={{ marginTop: -4, marginBottom: 12 }}>
        สถานะตอนนี้ <Badge tone={toneForNews(item.status)}>{NEWS_STATUS_LABEL[item.status]}</Badge>
        {item.autoScheduled ? " · เข้าสล็อตอัตโนมัติ" : ""}
        {item.pinned ? " · ปักหมุด" : ""}
        {review ? " · หมวดหรือแหล่งนี้บังคับให้คนดูก่อน" : " · ไม่บังคับตรวจ"}
      </p>
      {item.summaryError ? <p className="adm-alert danger">{item.summaryError}</p> : null}
      {item.flagReason ? <p className="adm-alert warning">{item.flagReason}</p> : null}
      <div className="adm-split">
        <Panel title="ต้นฉบับ">
          <p className="adm-note">
            {src?.name} · {item.originalLang === "en" ? "ต้นฉบับภาษาอังกฤษ" : "ต้นฉบับภาษาไทย"} · ดึงเมื่อ {thaiStamp(item.fetchedAt)}
          </p>
          <h2 style={{ fontSize: 20 }}>{item.originalTitle}</h2>
          <p className="adm-original">{item.originalBody}</p>
          <p>
            <a href={item.sourceUrl} target="_blank" rel="noreferrer">
              เปิดลิงก์แหล่ง
            </a>
          </p>
        </Panel>
        <Panel title="ฉบับที่จะเผยแพร่">
          <div className="adm-stack">
            <Field label="หัวข้อ">
              <input className="adm-input" value={item.headline} onChange={(e) => setItem({ ...item, headline: e.target.value })} />
            </Field>
            <Field label="สรุป">
              <textarea className="adm-textarea" value={item.summary} onChange={(e) => setItem({ ...item, summary: e.target.value })} />
            </Field>
            <Field label="ประเด็นหลัก บรรทัดละข้อ">
              <textarea className="adm-textarea" value={points} onChange={(e) => setPoints(e.target.value)} />
            </Field>
            <Field label="หมวด">
              <select
                className="adm-select"
                value={item.categoryId}
                onChange={(e) => {
                  const categoryId = e.target.value;
                  const nextCat = categoryOf(desk.categories, categoryId);
                  setItem((cur) => {
                    const moved = { ...cur, categoryId, topics: [] };
                    if (nextCat?.requireReview && cur.status !== "published" && cur.status !== "hidden" && cur.status !== "fetched") {
                      return { ...moved, status: "needs_review", scheduledFor: null, autoScheduled: false };
                    }
                    return moved;
                  });
                }}
              >
                {desk.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nameTh}
                    {c.requireReview ? " · บังคับตรวจ" : ""}
                  </option>
                ))}
              </select>
            </Field>
            <div>
              <p className="adm-note">หัวข้อในหมวด</p>
              <div className="adm-checks">
                {topics.map((t) => (
                  <label key={t.id} className={`adm-check${item.topics.includes(t.name) ? " on" : ""}`}>
                    <input
                      type="checkbox"
                      checked={item.topics.includes(t.name)}
                      onChange={() =>
                        setItem((cur) => ({
                          ...cur,
                          topics: cur.topics.includes(t.name) ? cur.topics.filter((x) => x !== t.name) : [...cur.topics, t.name],
                        }))
                      }
                    />
                    {t.name}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <p className="adm-note">ช่องทาง</p>
              <div className="adm-checks">
                {(["web", "app", "push"] as Channel[]).map((ch) => (
                  <label key={ch} className={`adm-check${item.channels.includes(ch) ? " on" : ""}`}>
                    <input type="checkbox" checked={item.channels.includes(ch)} onChange={() => toggleChannel(ch)} />
                    {CHANNEL_LABEL[ch]}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </Panel>
      </div>
      <Panel title="เวลาเผยแพร่">
        <p className="adm-note">
          สล็อตของหมวดนี้ {slots.join(" · ")}
          {previewSlot ? ` · ถ้าปล่อยตอนนี้จะลง ${thaiStamp(previewSlot)}` : ""}
          {item.publishedAt ? ` · เผยแพร่ไปแล้วเมื่อ ${thaiStamp(item.publishedAt)}` : ""}
        </p>
        <div className="adm-filters">
          <Field label="วันที่">
            <input className="adm-input" type="date" value={day} onChange={(e) => setDay(e.target.value)} />
          </Field>
          <Field label="สล็อต">
            <select className="adm-select" value={slots.includes(slot) ? slot : slots[0]} onChange={(e) => setSlot(e.target.value)}>
              {slots.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
        </div>
        <div className="adm-actions">
          <button type="button" className="adm-btn primary" onClick={saveText}>
            บันทึกข้อความ
          </button>
          <button type="button" className="adm-btn ghost" onClick={() => setItem({ ...item, pinned: !item.pinned })}>
            {item.pinned ? "เอาหมุดออก" : "ปักหมุด"}
          </button>
          <button type="button" className="adm-btn ghost" onClick={() => setItem({ ...item, flagged: !item.flagged, flagReason: item.flagged ? null : item.flagReason || "ปักธงโดยผู้ดูแล" })}>
            {item.flagged ? "เอาธงออก" : "ปักธงคุณภาพ"}
          </button>
          {(item.status === "fetched" || item.status === "summary_failed") && (
            <button
              type="button"
              className="adm-btn accent"
              onClick={() =>
                confirm({
                  title: "ให้ AI สรุปใหม่?",
                  body: review ? "หมวดหรือแหล่งนี้บังคับตรวจ สรุปแล้วจะค้างไว้ให้คนดูก่อนเข้าสล็อต" : "สรุปเสร็จแล้วระบบจะใส่สล็อตถัดไปของหมวดให้ทันที",
                  confirmLabel: "สรุปใหม่",
                  run: () => {
                    setItem(applySummary({ ...item, keyPoints: points.split("\n").filter(Boolean) }, desk.categories, desk.sources, nowMs));
                    notify(review ? "สรุปแล้ว และพักไว้เพราะบังคับตรวจ" : "สรุปแล้วและเข้าสล็อตถัดไป");
                  },
                })
              }
            >
              ให้ AI สรุปใหม่
            </button>
          )}
          {item.summary || item.draftSummary ? (
            <button
              type="button"
              className="adm-btn ghost"
              onClick={() => {
                const time = slots.includes(slot) ? slot : slots[0];
                const when = new Date(`${day || addCalendarDays(bkkDateKey(desk.now), 0)}T${time}:00+07:00`).toISOString();
                confirm({
                  title: "จัดเวลาเผยแพร่?",
                  body: `จะลงเว็บและแอปตามช่องทางที่เลือกใน ${thaiStamp(when)}`,
                  confirmLabel: "ตั้งเวลา",
                  run: () => {
                    setItem({ ...item, status: "scheduled", scheduledFor: when, autoScheduled: false, summary: item.summary || item.draftSummary, headline: item.headline || item.originalTitle, summaryError: null });
                    notify("ตั้งเวลาในหน้านี้แล้ว");
                  },
                });
              }}
            >
              ตั้งเวลานี้
            </button>
          ) : null}
          <button
            type="button"
            className="adm-btn accent"
            onClick={() =>
              confirm({
                title: "เผยแพร่ทันที?",
                body: "ข้ามสล็อต และขึ้นช่องทางที่เลือกตอนนี้",
                confirmLabel: "เผยแพร่เลย",
                run: () => {
                  setItem({ ...item, status: "published", publishedAt: desk.now, scheduledFor: desk.now, autoScheduled: false, headline: item.headline || item.originalTitle, summary: item.summary || item.draftSummary });
                  notify("เผยแพร่ในหน้านี้แล้ว");
                },
              })
            }
          >
            เผยแพร่ทันที
          </button>
          {item.status !== "hidden" ? (
            <button
              type="button"
              className="adm-btn danger"
              onClick={() =>
                confirm({
                  title: "ซ่อนข่าวนี้?",
                  body: "ดึงออกจากเว็บและแอป รายการยังอยู่ในประวัติ",
                  confirmLabel: "ซ่อน",
                  danger: true,
                  run: () => {
                    setItem(hideItem(item));
                    notify("ซ่อนในหน้านี้แล้ว");
                  },
                })
              }
            >
              ซ่อน
            </button>
          ) : (
            <button
              type="button"
              className="adm-btn primary"
              onClick={() =>
                confirm({
                  title: "นำกลับเข้าสล็อต?",
                  body: "ข่าวจะไปรอสล็อตถัดไปของหมวด แทนที่จะขึ้นทันที",
                  confirmLabel: "นำกลับ",
                  run: () => {
                    setItem(placeOnNextSlot({ ...item, summary: item.summary || item.draftSummary, headline: item.headline || item.originalTitle }, desk.categories, nowMs, false));
                    notify("นำกลับเข้าสล็อตในหน้านี้แล้ว");
                  },
                })
              }
            >
              นำกลับเข้าสล็อต
            </button>
          )}
          <Link className="adm-btn ghost" href="/admin/news/sources">
            {src?.status === "blocked" ? "แหล่งนี้ถูกบล็อก" : "จัดการแหล่งข่าว"}
          </Link>
        </div>
      </Panel>
      {dialog}
    </>
  );
}
