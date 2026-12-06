"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PAGE_SIZE, pageWindow } from "@/lib/admin/page";

export function useListQuery(query: Record<string, string>, pageParam = "page") {
  const router = useRouter();
  const pathname = usePathname();
  function replace(updates: Record<string, string | null>, resetPage = false) {
    const next = new URLSearchParams(query);
    for (const [key, value] of Object.entries(updates)) {
      if (value == null || value === "") next.delete(key);
      else next.set(key, value);
    }
    if (resetPage) next.delete(pageParam);
    const q = next.toString();
    router.push(q ? `${pathname}?${q}` : pathname, { scroll: false });
  }
  return { replace };
}

export function Pagination({ page, total, query, pageParam = "page" }: { page: number; total: number; query: Record<string, string>; pageParam?: string }) {
  const { replace } = useListQuery(query, pageParam);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const start = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end = total === 0 ? 0 : Math.min(total, page * PAGE_SIZE);
  const window = pageWindow(page, pages);

  function go(nextPage: number) {
    replace({ [pageParam]: nextPage <= 1 ? null : String(nextPage) });
  }

  return (
    <div className="adm-pages">
      <p>
        {start}-{end} จาก {total} รายการ
      </p>
      <nav aria-label="เลขหน้า">
        <button type="button" className="adm-page-btn" aria-label="หน้าแรก" disabled={page <= 1} onClick={() => go(1)}>
          «
        </button>
        <button type="button" className="adm-page-btn" aria-label="ก่อนหน้า" disabled={page <= 1} onClick={() => go(page - 1)}>
          ‹
        </button>
        {window.map((item, index) =>
          item === "ellipsis" ? (
            <span key={`gap-${index}`} className="adm-page-gap" aria-hidden="true">
              …
            </span>
          ) : (
            <button key={item} type="button" className="adm-page-btn" aria-label={`หน้า ${item}`} aria-current={item === page ? "page" : undefined} onClick={() => go(item)}>
              {item}
            </button>
          ),
        )}
        <button type="button" className="adm-page-btn" aria-label="ถัดไป" disabled={page >= pages} onClick={() => go(page + 1)}>
          ›
        </button>
        <button type="button" className="adm-page-btn" aria-label="หน้าสุดท้าย" disabled={page >= pages} onClick={() => go(pages)}>
          »
        </button>
      </nav>
    </div>
  );
}

export function SearchField({ label, value, placeholder, onChange }: { label: string; value: string; placeholder?: string; onChange: (value: string) => void }) {
  const [text, setText] = useState(value);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  useEffect(() => setText(value), [value]);
  useEffect(() => {
    if (text === value) return;
    const timer = window.setTimeout(() => onChangeRef.current(text), 300);
    return () => window.clearTimeout(timer);
  }, [text, value]);
  return (
    <label className="adm-field">
      <span>{label}</span>
      <input className="adm-input" value={text} placeholder={placeholder} onChange={(e) => setText(e.target.value)} />
    </label>
  );
}

export function SortHeader({ label, field, sort, onSort }: { label: string; field: string; sort: string; onSort: (value: string) => void }) {
  const [active, dir] = sort.split(".");
  const on = active === field;
  const next = on && dir === "desc" ? "asc" : "desc";
  return (
    <th scope="col" aria-sort={on ? (dir === "asc" ? "ascending" : "descending") : "none"}>
      <button type="button" className="adm-sort" onClick={() => onSort(`${field}.${next}`)}>
        {label}
        {on ? (dir === "asc" ? " ↑" : " ↓") : ""}
      </button>
    </th>
  );
}
