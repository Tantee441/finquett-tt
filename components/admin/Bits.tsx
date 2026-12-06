import type { ReactNode } from "react";

export function Badge({ tone = "muted", children }: { tone?: "good" | "bad" | "warn" | "info" | "muted" | "pro" | "brand"; children: ReactNode }) {
  return <span className={`adm-badge ${tone}`}>{children}</span>;
}

export function PageHead({ title, lede, children }: { title: string; lede?: string; children?: ReactNode }) {
  return (
    <header className="adm-head">
      <div>
        <h1>{title}</h1>
        {lede ? <p>{lede}</p> : null}
      </div>
      {children ? <div className="adm-head-actions">{children}</div> : null}
    </header>
  );
}

export function Panel({ title, extra, children, className }: { title?: string; extra?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`adm-card${className ? ` ${className}` : ""}`}>
      {title || extra ? (
        <div className="adm-card-top">
          {title ? <h2>{title}</h2> : <span />}
          {extra}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <article className="adm-kpi">
      <p className="adm-kpi-label">{label}</p>
      <p className="adm-kpi-value">{value}</p>
      {hint ? <p className="adm-kpi-hint">{hint}</p> : null}
    </article>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="adm-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="adm-empty">{children}</p>;
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (n: number) => void }) {
  if (pages <= 1) return null;
  return (
    <div className="adm-pager">
      <button type="button" className="adm-btn ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        ก่อนหน้า
      </button>
      <span>
        หน้า {page} จาก {pages}
      </span>
      <button type="button" className="adm-btn ghost" disabled={page >= pages} onClick={() => onPage(page + 1)}>
        ถัดไป
      </button>
    </div>
  );
}
