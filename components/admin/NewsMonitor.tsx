import Link from "next/link";
import { Badge, PageHead, Panel } from "@/components/admin/Bits";
import { NewsNav } from "@/components/admin/NewsNav";
import { bkkDateKey, bkkParts, num, thaiStamp } from "@/lib/admin/format";
import { CHANNEL_LABEL, NEWS_STATUS_LABEL, toneForNews } from "@/lib/admin/labels";
import { categoryOf, sourceOf } from "@/lib/admin/news-flow";
import type { NewsDesk } from "@/lib/admin/queries";
import type { AdminNewsItem, NewsCategory } from "@/lib/admin/types";

function hhmm(iso: string) {
  const p = bkkParts(iso);
  return `${p.hour}:${p.minute}`;
}

function nextSlot(cat: NewsCategory, now: string) {
  const nowMs = Date.parse(now);
  const today = bkkDateKey(now);
  for (let add = 0; add < 3; add++) {
    const day = bkkDateKey(new Date(Date.parse(`${today}T12:00:00+07:00`) + add * 86400000).toISOString());
    for (const slot of [...cat.slots].sort()) {
      const ms = Date.parse(`${day}T${slot}:00+07:00`);
      if (ms > nowMs) return { day, slot, iso: new Date(ms).toISOString() };
    }
  }
  return null;
}

export function NewsMonitor({ desk }: { desk: NewsDesk }) {
  const { news, categories, sources, now } = desk;
  const count = (status: AdminNewsItem["status"]) => news.filter((n) => n.status === status).length;
  const publishedToday = news.filter((n) => n.status === "published" && n.publishedAt && bkkDateKey(n.publishedAt) === bkkDateKey(now));
  const queued = news.filter((n) => n.status === "fetched" || n.status === "summarized");
  const attentionNews = news.filter((n) => n.status === "summary_failed" || n.status === "needs_review" || n.flagged);
  const brokenSources = sources.filter((s) => s.status === "error");
  const badSources = sources.filter((s) => s.status === "error" || s.status === "blocked");
  const horizon = Date.parse(now) + 36 * 3600000;
  const recent = [...news.filter((n) => n.status === "published")].sort((a, b) => Date.parse(b.publishedAt ?? "") - Date.parse(a.publishedAt ?? "")).slice(0, 6);

  return (
    <>
      <PageHead title="ภาพรวมข่าว" lede="ข่าวไหลเอง: ดึงเข้า → AI สรุป → เข้าสล็อตถัดไปของหมวด → เผยแพร่บนเว็บและแอป คนไม่ต้องกดอนุมัติ ยกเว้นหมวดหรือแหล่งที่เปิดบังคับตรวจ" />
      <NewsNav />
      <div className="adm-flow">
        <article>
          <b>{num(count("fetched"))}</b>
          <span>ดึงเข้า รอสรุป</span>
        </article>
        <article>
          <b>{num(count("summarized"))}</b>
          <span>สรุปแล้ว รอเข้าสล็อต</span>
        </article>
        <article>
          <b>{num(count("scheduled"))}</b>
          <span>อยู่ในสล็อต</span>
        </article>
        <article>
          <b>{num(publishedToday.length)}</b>
          <span>เผยแพร่วันนี้</span>
        </article>
        <article>
          <b>{num(count("summary_failed") + brokenSources.length)}</b>
          <span>ดึงไม่ได้หรือสรุปพัง</span>
        </article>
      </div>
      <Panel title={`ต้องดู ${num(attentionNews.length + badSources.length)} รายการ`} extra={<Link href="/admin/news/items?flagged=1">เปิดรายการทั้งหมด</Link>}>
        <div className="adm-attention">
          {badSources.map((s) => (
            <Link key={s.id} href="/admin/news/sources">
              <span>
                <Badge tone={s.status === "blocked" ? "muted" : "bad"}>{s.status === "blocked" ? "บล็อกแหล่ง" : "ดึงข่าวไม่ได้"}</Badge>{" "}
                <b>{s.name}</b>
                <div className="adm-muted">{s.lastError}</div>
              </span>
              <span className="adm-muted">จัดการ</span>
            </Link>
          ))}
          {attentionNews.slice(0, 8).map((n) => (
            <Link key={n.id} href={`/admin/news/${n.id}`}>
              <span>
                <Badge tone={n.status === "summary_failed" ? "bad" : n.status === "needs_review" ? "warn" : "info"}>
                  {n.status === "summary_failed" ? "สรุปไม่สำเร็จ" : n.status === "needs_review" ? "รอตรวจ" : "คุณภาพต่ำ"}
                </Badge>{" "}
                <b>{n.headline || n.originalTitle}</b>
                <div className="adm-muted">
                  {categoryOf(categories, n.categoryId)?.nameTh} · {n.flagReason || n.summaryError || "หมวดนี้เปิดบังคับตรวจ"}
                </div>
              </span>
              <span className="adm-muted">เปิด</span>
            </Link>
          ))}
        </div>
      </Panel>
      <Panel title="สล็อตที่กำลังจะถึง แต่ละหมวด" extra={<Link href="/admin/news/schedule">แก้เวลาสล็อต</Link>}>
        <div className="adm-slot-grid">
          {categories.map((cat) => {
            const upcoming = nextSlot(cat, now);
            const items = news
              .filter((n) => n.categoryId === cat.id && n.scheduledFor && Date.parse(n.scheduledFor) > Date.parse(now) && Date.parse(n.scheduledFor) <= horizon)
              .sort((a, b) => Date.parse(a.scheduledFor ?? "") - Date.parse(b.scheduledFor ?? ""));
            const waiting = news.filter((n) => n.categoryId === cat.id && (n.status === "fetched" || n.status === "summarized" || n.status === "needs_review")).length;
            return (
              <article key={cat.id} className="adm-card" style={{ boxShadow: "none" }}>
                <div className="adm-card-top">
                  <h2>{cat.nameTh}</h2>
                  {cat.requireReview ? <Badge tone="warn">บังคับตรวจ</Badge> : <Badge tone="good">อัตโนมัติ</Badge>}
                </div>
                <p className="adm-note">
                  สล็อต {cat.slots.join(" · ")}
                  {upcoming ? ` · ถัดไป ${hhmm(upcoming.iso)}` : ""} · รอเข้าคิว {waiting} ข่าว
                </p>
                {items.length === 0 ? (
                  <p className="adm-note">ไม่มีข่าวใน 36 ชั่วโมงข้างหน้า</p>
                ) : (
                  items.map((n) => (
                    <div key={n.id} className="adm-slot-item">
                      <time dateTime={n.scheduledFor ?? undefined}>{n.scheduledFor ? hhmm(n.scheduledFor) : ""}</time>
                      <Link href={`/admin/news/${n.id}`}>
                        {n.pinned ? "ปักหมุด · " : ""}
                        {n.headline || n.originalTitle}
                      </Link>
                    </div>
                  ))
                )}
              </article>
            );
          })}
        </div>
      </Panel>
      <div className="adm-grid-2">
        <Panel title="ยังไม่เข้าสล็อต">
          {queued.length === 0 ? (
            <p className="adm-note">ไม่มีข่าวค้างก่อนสล็อต</p>
          ) : (
            queued.map((n) => (
              <div key={n.id} className="adm-slot-item">
                <Badge tone={toneForNews(n.status)}>{NEWS_STATUS_LABEL[n.status]}</Badge>
                <Link href={`/admin/news/${n.id}`}>{n.headline || n.originalTitle}</Link>
                <span className="adm-muted">{sourceOf(sources, n.sourceId)?.name}</span>
              </div>
            ))
          )}
        </Panel>
        <Panel title="เผยแพร่ล่าสุด" extra={<Link href="/admin/news/history">ประวัติ</Link>}>
          {recent.map((n) => (
            <div key={n.id} className="adm-slot-item">
              <time dateTime={n.publishedAt ?? undefined}>{n.publishedAt ? thaiStamp(n.publishedAt) : ""}</time>
              <Link href={`/admin/news/${n.id}`}>{n.headline}</Link>
              <span className="adm-muted">
                {n.channels.map((c) => CHANNEL_LABEL[c]).join(" · ")} · {num(n.viewsWeb + n.viewsApp)} วิว
              </span>
            </div>
          ))}
        </Panel>
      </div>
    </>
  );
}
