// Helpers for repeating events (ACF "repeatType" field: none | weekly | monthly).
// All dates are handled as UTC "YYYY-MM-DD" strings so they never shift by timezone.
//
// weekly  -> repeats every 7 days on the same weekday as the start date
// monthly -> repeats on the same week + weekday of each month as the start date
//            (e.g. start date Dec 12, 2026 = 2nd Saturday -> 2nd Saturday every month).
//            If the start date is the 5th occurrence of its weekday, it repeats on the
//            LAST occurrence of that weekday each month.

export type RepeatType = "none" | "weekly" | "monthly";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ORDINALS = ["", "1st", "2nd", "3rd", "4th", "Last"];

export const getRepeatType = (details: any): RepeatType => {
  const raw = Array.isArray(details?.repeatType) ? details.repeatType[0] : details?.repeatType;
  const value = (raw || "none").toString().toLowerCase();
  if (value === "monthly") return "monthly";
  if (value === "none" || value === "") return "none";
  return "weekly"; // anything else keeps the previous behaviour (weekly)
};

const toDate = (str: string) => {
  const [y, m, d] = str.split("T")[0].split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

const toStr = (date: Date) => date.toISOString().split("T")[0];

// Which occurrence of its weekday a date is (1-4, or 5 = last)
const getNth = (date: Date) => Math.min(Math.ceil(date.getUTCDate() / 7), 5);

// Date of the nth weekday in a given month (nth 5 = last one in the month)
const nthWeekdayOfMonth = (year: number, month: number, weekday: number, nth: number) => {
  if (nth >= 5) {
    const last = new Date(Date.UTC(year, month + 1, 0));
    last.setUTCDate(last.getUTCDate() - ((last.getUTCDay() - weekday + 7) % 7));
    return last;
  }
  const first = new Date(Date.UTC(year, month, 1));
  const offset = (weekday - first.getUTCDay() + 7) % 7;
  return new Date(Date.UTC(year, month, 1 + offset + (nth - 1) * 7));
};

// All occurrence dates (YYYY-MM-DD) from the start date up to `until` (inclusive)
export const getOccurrences = (details: any, until: string): string[] => {
  if (!details?.eventDate) return [];
  const type = getRepeatType(details);
  const start = toDate(details.eventDate);
  let end = toDate(until);
  if (details.repeatUntil && toDate(details.repeatUntil) < end) end = toDate(details.repeatUntil);

  if (type === "none") return start <= end ? [toStr(start)] : [];

  const dates: string[] = [];
  if (type === "weekly") {
    for (const d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 7)) dates.push(toStr(d));
    return dates;
  }

  // monthly
  const weekday = start.getUTCDay();
  const nth = getNth(start);
  for (let i = 0; ; i++) {
    const d = nthWeekdayOfMonth(start.getUTCFullYear(), start.getUTCMonth() + i, weekday, nth);
    if (d > end) break;
    if (d >= start) dates.push(toStr(d));
  }
  return dates;
};

// Next occurrence on or after `from` (YYYY-MM-DD), or null if the series has ended
export const getNextOccurrence = (details: any, from: string): string | null => {
  if (!details?.eventDate) return null;
  const type = getRepeatType(details);
  const start = details.eventDate.split("T")[0];
  if (type === "none") return start >= from ? start : null;

  // Look ahead far enough to always find the next one
  const horizon = toDate(from);
  horizon.setUTCDate(horizon.getUTCDate() + 70);
  return getOccurrences(details, toStr(horizon)).find((d) => d >= from) || null;
};

// Badge text, e.g. "Weekly" or "Monthly · 2nd Sat"
export const getRepeatLabel = (details: any): string | null => {
  const type = getRepeatType(details);
  if (type === "weekly") return "Weekly";
  if (type === "monthly" && details?.eventDate) {
    const start = toDate(details.eventDate);
    return `Monthly · ${ORDINALS[getNth(start)]} ${WEEKDAYS[start.getUTCDay()]}`;
  }
  return null;
};
