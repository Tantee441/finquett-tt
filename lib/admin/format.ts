const MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

export function bkkParts(iso: string) {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const map: Record<string, string> = {};
  for (const p of fmt.formatToParts(new Date(iso))) map[p.type] = p.value;
  return map;
}

/** YYYY-MM-DD in Asia/Bangkok. */
export function bkkDateKey(iso: string) {
  const p = bkkParts(iso);
  return `${p.year}-${p.month}-${p.day}`;
}

export function bkkMonthKey(iso: string) {
  const p = bkkParts(iso);
  return `${p.year}-${p.month}`;
}

export function thaiStamp(iso: string) {
  const p = bkkParts(iso);
  return `${Number(p.day)} ${MONTHS[Number(p.month) - 1]} ${p.year} ${p.hour}:${p.minute}`;
}

export function thaiDay(isoOrKey: string) {
  const key = isoOrKey.length === 10 ? isoOrKey : bkkDateKey(isoOrKey);
  const [y, m, d] = key.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`;
}

export function thaiShort(isoOrKey: string) {
  const key = isoOrKey.length === 10 ? isoOrKey : bkkDateKey(isoOrKey);
  const [, m, d] = key.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]}`;
}

export function satang(n: number) {
  return Math.round(n * 100) / 100;
}

export function baht(n: number) {
  const rounded = satang(n);
  const digits = Number.isInteger(rounded) ? 0 : 2;
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(rounded);
}

export function num(n: number) {
  return new Intl.NumberFormat("th-TH").format(n);
}

export function pct(n: number) {
  if (!Number.isFinite(n)) return "—";
  return `${(n * 100).toFixed(1)}%`;
}

export function addCalendarDays(dateKey: string, add: number) {
  const dt = new Date(`${dateKey}T12:00:00+07:00`);
  return bkkDateKey(new Date(dt.getTime() + add * 86400000).toISOString());
}

/** First category slot strictly after `fromMs`. */
export function nextSlotIso(slots: string[], fromMs: number) {
  const sorted = [...slots].filter((s) => /^\d{2}:\d{2}$/.test(s)).sort();
  const startKey = bkkDateKey(new Date(fromMs).toISOString());
  for (let add = 0; add < 10; add++) {
    const day = addCalendarDays(startKey, add);
    for (const slot of sorted) {
      const ms = Date.parse(`${day}T${slot}:00+07:00`);
      if (ms > fromMs) return new Date(ms).toISOString();
    }
  }
  return new Date(fromMs + 86400000).toISOString();
}
