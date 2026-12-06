// Read list state from the URL. Safe to import from server pages.
export type SearchParams = Record<string, string | string[] | undefined>;

export function text(value: string | string[] | undefined) {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").trim();
}

export function pageFrom(value: string | string[] | undefined) {
  const n = Number(text(value));
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 1;
}

export function sortFrom(value: string | string[] | undefined, allowed: readonly string[], fallback: string): { field: string; dir: "asc" | "desc" } {
  const raw = text(value);
  const [field, dir] = raw.split(".");
  if (field && allowed.includes(field) && (dir === "asc" || dir === "desc")) return { field, dir };
  const [fbField, fbDir] = fallback.split(".");
  return { field: fbField, dir: fbDir === "asc" ? "asc" : "desc" };
}

export function queryRecord(sp: SearchParams, keys: readonly string[]) {
  const out: Record<string, string> = {};
  for (const key of keys) {
    const value = text(sp[key]);
    if (value) out[key] = value;
  }
  return out;
}

export function bySort<T>(rows: T[], field: string, dir: "asc" | "desc", value: (row: T, field: string) => string | number) {
  const sign = dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const av = value(a, field);
    const bv = value(b, field);
    if (av < bv) return -1 * sign;
    if (av > bv) return 1 * sign;
    return 0;
  });
}
