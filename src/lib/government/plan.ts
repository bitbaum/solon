/**
 * A person's own plan for something that happens in their life: which steps
 * are theirs, by when, and what comes next. Pure and the same for every event
 * and every place; what the steps are is data (config/services/life-event.ts).
 * It runs in the reader's browser, where their answers stay.
 */
import type { FormTarget } from "@bitbaum/ai-kit/forms";
import type { Condition, Term } from "@/lib/config/services/life-event";
import { addDays } from "./days";

/** An event as a reader sees it, in their language: all a browser needs, so it loads no register. */
export interface PlanStepView {
  id: string;
  when: string;
  title: string;
  href: string | null;
  body: string | null;
  note: string | null;
  bring: string[];
  links: { label: string; url: string }[];
  if?: Readonly<Record<string, readonly string[]>>;
  due?: { from?: Term; by?: Term };
  letter?: { subject: string; text: string; to?: readonly string[]; email?: string };
  /** The page that writes this step's papers. */
  papers?: string;
}
export interface PlanView {
  /** `<place>/<event>`: what the reader's own file knows it by. */
  key: string;
  title: string;
  href: string;
  day: string;
  /** Whether that day is usually over. */
  past: boolean;
  example: string;
  questions: {
    id: string;
    ask: string;
    hint?: string;
    several: boolean;
    options: { id: string; label: string }[];
    if?: Condition;
  }[];
  choice?: {
    id: string;
    title: string;
    options: { id: string; label: string; gist: string }[];
    rules: { option: string; if: Condition; why: string }[];
  };
  facts: { label: string; of: { if: Condition; text: string }[] }[];
  steps: PlanStepView[];
  form: Pick<FormTarget, "key" | "fields">;
}

/** By question, what was answered; a question that is absent was not answered. */
export type Answers = Readonly<Record<string, readonly string[]>>;

/** So many months later; the last day of a shorter month. Pure. */
export function addMonths(day: string, months: number): string {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  const last = new Date(Date.UTC(y, m - 1 + months + 1, 0));
  last.setUTCDate(Math.min(d, last.getUTCDate()));
  return last.toISOString().slice(0, 10);
}
export function termDay(day: string, term: Term): string {
  if ("days" in term) return addDays(day, term.days);
  if ("months" in term) return addMonths(day, term.months);
  return `${Number(day.slice(0, 4)) + 1}-${term.nextYear}`;
}

/** Whether a step is for this person: only an answer can rule it out. */
export const isFor = (step: Pick<PlanStepView, "if">, answers: Answers): boolean =>
  Object.entries(step.if ?? {}).every(
    ([question, wanted]) =>
      !answers[question]?.length || answers[question].some((a) => wanted.includes(a)),
  );

/** Whether the answers say so: a question that was not answered meets nothing. */
export const isMet = (condition: Condition, answers: Answers): boolean =>
  Object.entries(condition).every(([q, wanted]) => answers[q]?.some((a) => wanted.includes(a)));

/** What the answers lead to, and why; the reader's own choice stands over it. */
export function chosen(choice: PlanView["choice"], answers: Answers) {
  if (!choice) return null;
  const rule = choice.rules.find((r) => isMet(r.if, answers));
  const own = answers[choice.id]?.[0];
  const option = choice.options.find((o) => o.id === (own ?? rule?.option));
  if (!option) return null;
  return {
    option,
    why: option.id === rule?.option ? rule.why : option.gist,
    suggested: rule?.option,
  };
}
/** The reader's day, asked after the questions. */
export const DAY = "day";
/** What "I don't know" comes to: the answer that claims nothing, where there is one. */
const passedOver = ({ several, options }: PlanView["questions"][number]): readonly string[] =>
  several ? [NONE] : options.some((o) => o.id === ELSE) ? [ELSE] : [];
type Asking = Pick<PlanView, "questions" | "choice">;
/**
 * The answers that count, with what they lead to among them: one given to a
 * question that an earlier answer has since ruled out no longer does. Of a
 * list that was not asked, or passed over, nothing is true; and who cannot say
 * which, where "something else" is offered, has something else.
 */
export function counted({ questions, choice }: Asking, answers: Answers): Answers {
  const own = choice && answers[choice.id];
  const withForm = (known: Answers): Answers => {
    const it = chosen(choice, own ? { ...known, [choice!.id]: own } : known);
    return choice && it ? { ...known, [choice.id]: [it.option.id] } : known;
  };
  let known: Answers = {};
  for (const q of questions) {
    if (isFor(q, withForm(known))) {
      const said = answers[q.id];
      if (said) known = { ...known, [q.id]: said.length ? said : passedOver(q) };
    } else if (q.several) known = { ...known, [q.id]: [NONE] };
  }
  return withForm(known);
}
/** What is asked of this person, in order: a question their answers rule out is not. */
export function askedOf(plan: Asking, answers: Answers): string[] {
  const known = counted(plan, answers);
  return [...plan.questions.filter((q) => isFor(q, known)).map((q) => q.id), DAY];
}
/** The first they have neither answered nor passed over (an empty answer); null when all is said. */
export const firstOpen = (
  asked: readonly string[],
  { answers, day }: { answers: Answers; day?: string },
): string | null => asked.find((id) => !answers[id] && !(id === DAY && day)) ?? null;
/** The lines that sum the plan up, as far as the answers tell. */
export const factsOf = (facts: PlanView["facts"], answers: Answers) =>
  facts.flatMap(({ label, of }) => {
    const said = of.find((f) => isMet(f.if, answers));
    return said ? [{ label, text: said.text }] : [];
  });

/** Whether every question a step depends on has been answered. */
const isSure = (step: Pick<PlanStepView, "if">, answers: Answers): boolean =>
  Object.keys(step.if ?? {}).every((question) => answers[question]?.length);

/** `open` where no date is known yet, `later` where it is too early to do it. */
export type StepState = "done" | "late" | "now" | "later" | "open";
export interface Planned {
  step: PlanStepView;
  from: string | null;
  by: string | null;
  /** Whether it is theirs by what they answered, not only for want of an answer. */
  sure: boolean;
  state: StepState;
}

/** The steps that are this person's, in the order of their dates. */
export function planOf(
  steps: readonly PlanStepView[],
  { answers, day, done }: { answers: Answers; day?: string; done: readonly string[] },
  today: string,
): Planned[] {
  const mine = steps
    .filter((step) => isFor(step, answers))
    .map((step): Planned => {
      const from = day && step.due?.from ? termDay(day, step.due.from) : null;
      const by = day && step.due?.by ? termDay(day, step.due.by) : null;
      const sure = isSure(step, answers);
      const state = done.includes(step.id)
        ? "done"
        : sure && by && by < today
          ? "late"
          : from && from > today
            ? "later"
            : day
              ? "now"
              : "open";
      return { step, from, by, sure, state };
    });
  // A step without a date of its own belongs to the day itself.
  const at = (p: Planned) => p.by ?? p.from ?? day!;
  return day ? mine.sort((a, b) => at(a).localeCompare(at(b))) : mine;
}
/** The first that is certainly theirs and not done. */
export const nextOf = (planned: readonly Planned[]): Planned | null =>
  planned.find((p) => p.state !== "done" && p.sure) ?? null;

/** A letter with the reader's own day and addresses in it; what is missing stays "…". */
export const filled = (text: string, values: Readonly<Record<string, string | undefined>>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => values[key]?.trim() || "…");

/** Longer ago than this, a day somebody named without a year is the coming one. */
const JUST_MOVED = 90;
/**
 * The day a model read from a sentence, never left in a year that is over: "1 April" said in
 * December is next April. Someone may have moved last month, so a recent day stays. Where the day
 * is `past`, a letter that came, the last such day is meant.
 */
export function comingDay(day: string, today: string, past = false): string {
  let coming = day;
  while (coming < addDays(today, -JUST_MOVED)) coming = addMonths(coming, 12);
  if (past) while (coming > addDays(today, JUST_MOVED)) coming = addMonths(coming, -12);
  return coming;
}

/** What a model wrote into the form, as answers: only options the questions have. */
export function answersFrom(
  questions: readonly { id: string; options: readonly { id: string }[] }[],
  values: Readonly<Record<string, unknown>>,
): Answers {
  return Object.fromEntries(
    questions.flatMap(({ id, options }) => {
      const said = [values[id]].flat().filter((v) => options.some((o) => o.id === v)) as string[];
      return said.length ? [[id, said]] : [];
    }),
  );
}
/** The answers after a tap on an option: a second tap takes it back, and "none" stands alone. */
export function answered(
  { id, several }: Pick<PlanView["questions"][number], "id" | "several">,
  option: string,
  answers: Answers,
): Answers {
  const had = answers[id] ?? [];
  const now = had.includes(option)
    ? had.filter((o) => o !== option)
    : several && option !== NONE
      ? [...had.filter((o) => o !== NONE), option]
      : [option];
  return { ...answers, [id]: now };
}
/** The option of a question with several answers that says none of them is true. */
export const NONE = "none";
/** The option for whoever finds nothing that fits. */
const ELSE = "else";
