"use client";

/**
 * A person's own file on their dealings with the authorities: the name and
 * address their letters start with, and what they have sent and are waiting
 * for. Kept in their browser only; this site never receives it.
 */
import { deviceStore } from "@/lib/device-store";
import type { LetterWriter } from "@/lib/law/amend/letter";
import { addDays, calendar, isDay, today } from "./days";
import type { Answers } from "./plan";

export { addDays, today };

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
/** A plan the reader has begun (plan.ts): what they answered and did, and its dates as last worked out. */
export interface SavedPlan {
  /** `<place>/<event>`. */
  key: string;
  title: string;
  href: string;
  day?: string;
  answers: Answers;
  done: string[];
  /** The address they move to, for their letters and forms. */
  street?: string;
  town?: string;
  /** Their steps in order, so what comes next can be said on any page. */
  steps: { id: string; title: string; by?: string }[];
}
export interface MyFile {
  writer: LetterWriter | null;
  cases: Case[];
  plans: SavedPlan[];
}

/** Outside Zürich an office's slug begins with its government's letters. */
const HOMES = { "li-": "liechtenstein", "ch-": "switzerland", "vaduz-": "vaduz" };
/** The page of an office kept in the file, without the register the pages have. */
export const officePath = (slug: string): string => {
  const home = Object.entries(HOMES).find(([start]) => slug.startsWith(start))?.[1];
  return `/government/${home ?? "zurich"}/${slug}`;
};

const CASES_MAX = 100;
const PLANS_MAX = 20;
/** Days to wait before asking where the office states none: this site's suggestion, not a legal term. */
export const ASK_AFTER_DAYS = 30;

const store = deviceStore("solon.my-government");
const isText = (v: unknown, max = 300): v is string => typeof v === "string" && v.length <= max;
const isTexts = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => isText(x));
const listOf = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

function readPlan(p: Partial<SavedPlan> | null): SavedPlan[] {
  if (!isText(p?.key) || !isText(p.title) || !isText(p.href) || !p.href.startsWith("/")) return [];
  const answers = Object.entries(p.answers ?? {}).filter(([, a]) => isTexts(a));
  return [
    {
      key: p.key,
      title: p.title,
      href: p.href,
      ...(isDay(p.day) && { day: p.day }),
      ...(isText(p.street) && { street: p.street }),
      ...(isText(p.town) && { town: p.town }),
      answers: Object.fromEntries(answers),
      done: isTexts(p.done) ? p.done : [],
      steps: (listOf(p.steps) as SavedPlan["steps"]).filter(
        (s) => isText(s?.id) && isText(s.title) && (s.by === undefined || isDay(s.by)),
      ),
    },
  ];
}
/** What was stored, with anything that is not ours left out. Pure. */
export function readFile(json: string | null | undefined): MyFile {
  try {
    const saved = JSON.parse(json ?? "{}") as Record<string, unknown>;
    const w = saved.writer as Partial<LetterWriter> | null | undefined;
    const writer =
      w && isText(w.name) && isText(w.street) && isText(w.town)
        ? { name: w.name, street: w.street, town: w.town, email: isText(w.email) ? w.email : "" }
        : null;
    const plans = (listOf(saved.plans) as SavedPlan[]).flatMap(readPlan).slice(0, PLANS_MAX);
    const cases = (listOf(saved.cases) as Partial<Case>[])
      .filter(
        (c): c is Case =>
          isText(c?.id) &&
          isText(c.title) &&
          isText(c.subject) &&
          isText(c.office) &&
          isDay(c.sentOn) &&
          isDay(c.dueOn) &&
          (c.answeredOn === undefined || isDay(c.answeredOn)) &&
          isTexts(c.recipient),
      )
      .slice(0, CASES_MAX);
    return { writer, cases, plans };
  } catch {
    return { writer: null, cases: [], plans: [] };
  }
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
/** Changes a plan as it is stored now, so two quick changes do not lose each other; it then comes first. */
export const editPlan = (key: string, edit: (before: SavedPlan | undefined) => SavedPlan) =>
  change((f) => ({
    ...f,
    plans: [edit(f.plans.find((p) => p.key === key)), ...f.plans.filter((p) => p.key !== key)],
  }));
export const removePlan = (key: string) =>
  change((f) => ({ ...f, plans: f.plans.filter((p) => p.key !== key) }));
/** The first step of a plan that is not done. Pure. */
export const nextStep = ({ steps, done }: SavedPlan) =>
  steps.find((s) => !done.includes(s.id)) ?? null;
export const forgetFile = () => store.write(null);

/** The stored file as text; undefined until the browser is read. Parse it with readFile in a memo. */
export const useFileText = store.useText;

/** An all-day reminder for any calendar, on the day the answer is due. Pure. */
export const reminder = (c: Case, summary: string): string =>
  calendar(
    [{ id: c.id, day: c.dueOn, summary, description: [c.title, c.office].join("\n") }],
    c.sentOn,
  );
