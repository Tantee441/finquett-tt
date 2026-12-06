import Link from "next/link";
import { LogoMark } from "@/components/landing/LogoMark";
import { MarkdownBody, highlightText } from "@/components/legal/MarkdownBody";
import { loadPolicy, type PolicyDoc, type TocItem } from "@/lib/policies";
import { POLICIES, type PolicySlug } from "@/lib/policy-catalog";
import "./policy.css";

function TocLinks({ items }: { items: TocItem[] }) {
  return (
    <ol>
      {items.map((item) => (
        <li key={item.id} className={item.depth === 3 ? "depth-3" : undefined}>
          <a href={`#${item.id}`}>{item.text}</a>
        </li>
      ))}
    </ol>
  );
}

function PolicyToc({ items }: { items: TocItem[] }) {
  return (
    <>
      <details className="policy-toc policy-toc-mobile">
        <summary>สารบัญ</summary>
        <TocLinks items={items} />
      </details>
      <nav className="policy-toc policy-toc-desktop" aria-label="สารบัญ">
        <b>สารบัญ</b>
        <TocLinks items={items} />
      </nav>
    </>
  );
}

function MetaValue({ value }: { value: string }) {
  return <dd>{highlightText(value)}</dd>;
}

export function PolicyView({ slug }: { slug: PolicySlug }) {
  const doc: PolicyDoc = loadPolicy(slug);
  return (
    <div className="policy-page">
      <div className="policy-wrap">
        <header className="policy-top">
          <Link href="/" aria-label="FINQUETT หน้าแรก" className="policy-brand">
            <LogoMark size={36} />
            <span>
              FINQUE<span>TT</span>
            </span>
          </Link>
          <Link href="/login" className="fa-btn primary" style={{ height: 44 }}>
            เข้าสู่ระบบ
          </Link>
        </header>
        <p className="policy-draft" role="note">
          ฉบับร่างสำหรับเจ้าของและทนายความตรวจ หน้านี้ยังไม่ให้เครื่องมือค้นหาจัดทำดัชนี จุดสีเหลืองคือข้อความที่ยังต้องยืนยันก่อนเผยแพร่
        </p>
        <div className="policy-layout">
          <PolicyToc items={doc.toc} />
          <article className="policy-card">
            <h1>{doc.title}</h1>
            <dl className="policy-meta">
              <div>
                <dt>วันที่มีผลบังคับใช้</dt>
                <MetaValue value={doc.effective} />
              </div>
              <div>
                <dt>ปรับปรุงล่าสุด</dt>
                <MetaValue value={doc.updated ?? "ไม่ได้ระบุในร่างนี้"} />
              </div>
              <div>
                <dt>ฉบับ</dt>
                <MetaValue value={doc.version} />
              </div>
            </dl>
            <MarkdownBody markdown={doc.body} />
            <nav className="policy-more" aria-label="นโยบายอื่น">
              <b>นโยบายอื่น</b>
              <ul>
                {POLICIES.filter((item) => item.slug !== slug).map((item) => (
                  <li key={item.slug}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </article>
        </div>
      </div>
    </div>
  );
}
