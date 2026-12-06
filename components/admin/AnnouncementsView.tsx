"use client";

import { useState } from "react";
import { Badge, Field, PageHead, Panel } from "@/components/admin/Bits";
import { usePreview } from "@/components/admin/AdminUi";
import { useAdminAction } from "@/lib/admin/client";
import { thaiStamp } from "@/lib/admin/format";
import { ANNOUNCE_STATUS_LABEL, CHANNEL_LABEL } from "@/lib/admin/labels";
import type { Announcement, Channel } from "@/lib/admin/types";

const AUDIENCE = { all: "ทุกคน", free: "เฉพาะ Free", pro: "เฉพาะ Pro" } as const;

export function AnnouncementsView({ items }: { items: Announcement[] }) {
  const [rows, setRows] = useState(items);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<Announcement["audience"]>("all");
  const [channels, setChannels] = useState<Channel[]>(["push", "app"]);
  const { confirm, notify, dialog } = usePreview();
  const act = useAdminAction(notify);

  function toggle(ch: Channel) {
    setChannels((cur) => (cur.includes(ch) ? cur.filter((c) => c !== ch) : [...cur, ch]));
  }

  return (
    <>
      <PageHead title="ประกาศ" lede="ข้อความพุชและประกาศในแอป คนละชุดกับข่าวที่ปล่อยตามสล็อต" />
      <div className="adm-grid-2">
        <Panel title="รายการ">
          <div className="adm-stack">
            {rows.map((a) => (
              <article key={a.id} className="adm-linkrow" style={{ alignItems: "flex-start" }}>
                <div>
                  <b>{a.title}</b>
                  <p className="adm-note">{a.body}</p>
                  <p className="adm-note">
                    {AUDIENCE[a.audience]} · {a.channels.map((c) => CHANNEL_LABEL[c]).join(", ")}
                    {a.sentAt ? ` · ส่งแล้ว ${thaiStamp(a.sentAt)}` : a.scheduledFor ? ` · ตั้งเวลา ${thaiStamp(a.scheduledFor)}` : ""}
                  </p>
                </div>
                <Badge tone={a.status === "sent" ? "good" : a.status === "scheduled" ? "warn" : "muted"}>{ANNOUNCE_STATUS_LABEL[a.status]}</Badge>
              </article>
            ))}
          </div>
        </Panel>
        <Panel title="เขียนประกาศ">
          <form
            className="adm-stack"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!title.trim() || !body.trim() || channels.length === 0) {
                notify("ใส่หัวข้อ เนื้อหา และอย่างน้อยหนึ่งช่องทาง");
                return;
              }
              const draft: Announcement = {
                id: `local-${rows.length}`,
                title: title.trim(),
                body: body.trim(),
                audience,
                channels,
                status: "draft",
                scheduledFor: null,
                sentAt: null,
              };
              if (!(await act("announce.save", { title: draft.title, body: draft.body, audience, channels, send: false }, { ok: "เก็บฉบับร่างแล้ว" }))) return;
              setRows((list) => [draft, ...list]);
              setTitle("");
              setBody("");
            }}
          >
            <Field label="หัวข้อ">
              <input className="adm-input" value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="เนื้อหา">
              <textarea className="adm-textarea" value={body} onChange={(e) => setBody(e.target.value)} />
            </Field>
            <Field label="กลุ่มผู้รับ">
              <select className="adm-select" value={audience} onChange={(e) => setAudience(e.target.value as Announcement["audience"])}>
                <option value="all">ทุกคน</option>
                <option value="free">เฉพาะ Free</option>
                <option value="pro">เฉพาะ Pro</option>
              </select>
            </Field>
            <div className="adm-checks">
              {(["push", "app", "web"] as Channel[]).map((ch) => (
                <label key={ch} className={`adm-check${channels.includes(ch) ? " on" : ""}`}>
                  <input type="checkbox" checked={channels.includes(ch)} onChange={() => toggle(ch)} />
                  {CHANNEL_LABEL[ch]}
                </label>
              ))}
            </div>
            <div className="adm-actions">
              <button type="submit" className="adm-btn ghost">
                เก็บฉบับร่าง
              </button>
              <button
                type="button"
                className="adm-btn accent"
                onClick={() => {
                  if (!title.trim() || !body.trim()) {
                    notify("ใส่หัวข้อและเนื้อหาก่อนส่ง");
                    return;
                  }
                  confirm({
                    title: "ส่งประกาศตอนนี้?",
                    body: `ส่งถึง${AUDIENCE[audience]} ทาง ${channels.map((c) => CHANNEL_LABEL[c]).join(", ")}`,
                    confirmLabel: "ส่ง",
                    run: async () => {
                      if (!(await act("announce.save", { title: title.trim(), body: body.trim(), audience, channels, send: true }, { ok: "ส่งแล้ว" }))) return;
                      setRows((list) => [
                        { id: `local-${list.length}`, title: title.trim(), body: body.trim(), audience, channels, status: "sent", scheduledFor: null, sentAt: new Date().toISOString() },
                        ...list,
                      ]);
                      setTitle("");
                      setBody("");
                    },
                  });
                }}
              >
                ส่งเลย
              </button>
            </div>
          </form>
        </Panel>
      </div>
      {dialog}
    </>
  );
}
