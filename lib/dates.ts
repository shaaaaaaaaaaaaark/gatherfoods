export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export const SLOTS = ["breakfast", "lunch", "dinner", "snack"] as const;
export type Slot = (typeof SLOTS)[number];
export const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

const pad = (n: number) => String(n).padStart(2, "0");
const parse = (iso: string) => new Date(iso + "T00:00:00Z");

/** Today's date (server local time) as YYYY-MM-DD. */
export function todayIso() {
  const n = new Date();
  return `${n.getFullYear()}-${pad(n.getMonth() + 1)}-${pad(n.getDate())}`;
}

export function addDays(iso: string, n: number) {
  const d = parse(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** The Monday of the week containing the given date. */
export function mondayOf(iso: string) {
  const d = parse(iso);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

/** Date object (UTC midnight) used as the stored weekStart value. */
export const weekStartDate = (iso: string) => parse(mondayOf(iso));

/** Accepts ?week=YYYY-MM-DD from the URL; falls back to the current week. */
export function safeWeek(input?: string | null) {
  if (input && ISO_RE.test(input) && !isNaN(parse(input).getTime())) return mondayOf(input);
  return mondayOf(todayIso());
}

const fmt = (iso: string, o: Intl.DateTimeFormatOptions) =>
  parse(iso).toLocaleDateString("en-US", { timeZone: "UTC", ...o });

export function formatRange(mondayIso: string) {
  const end = addDays(mondayIso, 6);
  return `${fmt(mondayIso, { month: "short", day: "numeric" })} - ${fmt(end, { month: "short", day: "numeric", year: "numeric" })}`;
}

export const dayLabel = (mondayIso: string, i: number) => fmt(addDays(mondayIso, i), { month: "short", day: "numeric" });
