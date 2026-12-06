// One page size for every admin list. Change it here only.
// A Supabase adapter should use the same number:
//   .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1) plus a count.
import type { PageResult } from "./types";

export const PAGE_SIZE = 20;

export function paginate<T>(rows: T[], query: { page?: number; pageSize?: number } = {}): PageResult<T> {
  const pageSize = query.pageSize && query.pageSize > 0 ? query.pageSize : PAGE_SIZE;
  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(pages, Math.max(1, Math.floor(query.page ?? 1) || 1));
  const start = (page - 1) * pageSize;
  return { items: rows.slice(start, start + pageSize), total, page, pageSize };
}

export function pageWindow(page: number, pages: number): (number | "ellipsis")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const out: (number | "ellipsis")[] = [1];
  const left = Math.max(2, page - 1);
  const right = Math.min(pages - 1, page + 1);
  if (left > 2) out.push("ellipsis");
  for (let i = left; i <= right; i++) out.push(i);
  if (right < pages - 1) out.push("ellipsis");
  out.push(pages);
  return out;
}
