// Bangkok (UTC+7, no DST) calendar helpers for rounds.
import type { Round, Slot } from "@/lib/api/types";

const BKK = 7 * 3600_000;
export const SLOTS: Slot[] = ["06:00", "18:00"];

/** YYYY-MM-DD of the Bangkok calendar day. */
export function bkkDate(d: Date | number = Date.now()) {
  return new Date(+d + BKK).toISOString().slice(0, 10);
}

/** UTC instant of a Bangkok date + HH:mm. */
export function bkkInstant(date: string, hhmm: string) {
  return new Date(`${date}T${hhmm}:00+07:00`);
}

/** The round that is live now (latest slot at or before now). */
export function currentRound(now = Date.now()): Round {
  const today = bkkDate(now);
  for (const slot of [...SLOTS].reverse()) if (bkkInstant(today, slot).getTime() <= now) return { date: today, slot };
  const y = bkkDate(now - 86400_000);
  return { date: y, slot: SLOTS[SLOTS.length - 1] };
}

/** The next round after now. */
export function nextRound(now = Date.now()): Round {
  const today = bkkDate(now);
  for (const slot of SLOTS) if (bkkInstant(today, slot).getTime() > now) return { date: today, slot };
  return { date: bkkDate(now + 86400_000), slot: SLOTS[0] };
}

/** Start of the next occurrence of a given slot. */
export function nextRoundStart(slot: Slot, now = Date.now()) {
  const today = bkkInstant(bkkDate(now), slot);
  return today.getTime() > now ? today : bkkInstant(bkkDate(now + 86400_000), slot);
}

export function roundInstant(r: Round) {
  return bkkInstant(r.date, r.slot);
}
