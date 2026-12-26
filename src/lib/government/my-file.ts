"use client";

/**
 * A person's own file on their dealings with the authorities: the name and
 * address their letters start with, and what they have sent and are waiting
 * for. Kept in their browser only; this site never receives it.
 */
import { deviceStore } from "@/lib/device-store";
import type { LetterWriter } from "@/lib/law/amend/letter";

/** Something sent to an authority, and when an answer is due. */
export interface Case {
  id: string;
  /** What it is about, as the page named it. */
  title: string;
  /** The same in German, for the letter that asks. */
  subject: string;
  office: string;
  /** The office's page, where it has one in the directory. */
  slug?: string;
  /** Lines for the envelope, and the office's email, for the letter that asks. */
  recipient: string[];
  email?: string;
  /** ISO yyyy-mm-dd. */
  sentOn: string;
  dueOn: string;
  answeredOn?: string;
}
export interface MyFile {
  writer: LetterWriter | null;
  cases: Case[];
}

/** The page of an office kept in the file: its slug begins with the country's letters outside Zürich. */
export const officePath = (slug: string): string =>
  `/government/${slug.startsWith("li-") ? "liechtenstein" : slug.startsWith("ch-") ? "switzerland" : "zurich"}/${slug}`;

const CASES_MAX = 100;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
/** Days to wait before asking where the office states none: this site's suggestion, not a legal term. */
export const ASK_AFTER_DAYS = 30;

const store = deviceStore("solon.my-government");
const isText = (v: unknown, max = 300): v is string => typeof v === "string" && v.length <= max;
const isDay = (v: unknown): v is string =>
  isText(v, 10) && DAY.test(v) && !Number.isNaN(Date.parse(v));

/** What was stored, with anything that is not ours left out. Pure. */
export function readFile(json: string | null | undefined): MyFile {
  try {
    const saved = JSON.parse(json ?? "{}") as { writer?: unknown; cases?: unknown };
    const w = saved.writer as Partial<LetterWriter> | null | undefined;
    const writer =
      w && isText(w.name) && isText(w.street) && isText(w.town)
        ? { name: w.name, street: w.street, town: w.town, email: isText(w.email) ? w.email : "" }
        : null;
    const cases = (Array.isArray(saved.cases) ? (saved.cases as Partial<Case>[]) : [])
      .filter(
        (c): c is Case =>
          isText(c?.id) &&
          isText(c.title) &&
          isText(c.subject) &&
          isText(c.office) &&
          isDay(c.sentOn) &&
          isDay(c.dueOn) &&
          (c.answeredOn === undefined || isDay(c.answeredOn)) &&
          Array.isArray(c.recipient) &&
          c.recipient.every((l) => isText(l)),
      )
      .slice(0, CASES_MAX);
    return { writer, cases };
  } catch {
    return { writer: null, cases: [] };
  }
}

/** A day so many days later. Pure. */
export function addDays(day: string, days: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Today in the reader's own time zone, yyyy-mm-dd. */
export function today(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export type CaseState = "waiting" | "late" | "answered";
export const stateOf = (c: Case, day: string): CaseState =>
  c.answeredOn ? "answered" : day > c.dueOn ? "late" : "waiting";

/** Open ones first, the next due on top; answered ones last. Pure. */
export const inOrder = (cases: readonly Case[]): Case[] =>
  [...cases].sort(
    (a, b) =>
      Number(Boolean(a.answeredOn)) - Number(Boolean(b.answeredOn)) ||
      a.dueOn.localeCompare(b.dueOn),
  );

const change = (edit: (file: MyFile) => MyFile) =>
  store.write(JSON.stringify(edit(readFile(store.read()))));

export const saveWriter = (writer: LetterWriter | null) => change((f) => ({ ...f, writer }));
export const addCase = (c: Omit<Case, "id">) =>
  change((f) => ({ ...f, cases: [{ ...c, id: crypto.randomUUID() }, ...f.cases] }));
export const answerCase = (id: string, answeredOn: string | undefined) =>
  change((f) => ({
    ...f,
    cases: f.cases.map((c) => (c.id === id ? { ...c, answeredOn } : c)),
  }));
export const removeCase = (id: string) =>
  change((f) => ({ ...f, cases: f.cases.filter((c) => c.id !== id) }));
export const forgetFile = () => store.write(null);

/** The stored file as text; undefined until the browser is read. Parse it with readFile in a memo. */
export const useFileText = store.useText;

const escaped = (s: string) => s.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\r?\n/g, "\\n");
/** An all-day reminder for any calendar, on the day the answer is due. Pure. */
export function reminder(c: Case, summary: string): string {
  const compact = (day: string) => day.replace(/-/g, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//government-file//EN",
    "BEGIN:VEVENT",
    `UID:${c.id}@government-file`,
    `DTSTAMP:${compact(c.sentOn)}T000000Z`,
    `DTSTART;VALUE=DATE:${compact(c.dueOn)}`,
    `DTEND;VALUE=DATE:${compact(addDays(c.dueOn, 1))}`,
    `SUMMARY:${escaped(summary)}`,
    `DESCRIPTION:${escaped([c.title, c.office].join("\n"))}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
