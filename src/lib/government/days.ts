/** Days as ISO yyyy-mm-dd, and dates for any calendar. Pure. */

export const DAY = /^\d{4}-\d{2}-\d{2}$/;
export const isDay = (v: unknown): v is string =>
  typeof v === "string" && DAY.test(v) && !Number.isNaN(Date.parse(v));

/** A day so many days later. */
export function addDays(day: string, days: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Today in the reader's own time zone. */
export function today(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export interface CalendarDay {
  id: string;
  day: string;
  summary: string;
  description: string;
}
const escaped = (s: string) => s.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\r?\n/g, "\\n");
const compact = (day: string) => day.replace(/-/g, "");
/** All-day entries as an iCalendar file. */
export const calendar = (days: readonly CalendarDay[], madeOn: string): string =>
  [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//government-file//EN",
    ...days.flatMap(({ id, day, summary, description }) => [
      "BEGIN:VEVENT",
      `UID:${id}@government-file`,
      `DTSTAMP:${compact(madeOn)}T000000Z`,
      `DTSTART;VALUE=DATE:${compact(day)}`,
      `DTEND;VALUE=DATE:${compact(addDays(day, 1))}`,
      `SUMMARY:${escaped(summary)}`,
      `DESCRIPTION:${escaped(description)}`,
      "END:VEVENT",
    ]),
    "END:VCALENDAR",
    "",
  ].join("\r\n");
