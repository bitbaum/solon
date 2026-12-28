/** A life event with a plan as the reader's browser gets it: in their language, with the links worked out. */
import type { FormTarget } from "@bitbaum/ai-kit/forms";
import type { LifeEvent, PlanAsk, PlanQuestion } from "@/lib/config/services/life-event";
import { textIn } from "@/lib/config/services/types";
import {
  eventPath,
  eventsOf,
  papersPath,
  GOVERNMENTS,
  processById,
  processPath,
  type Government,
} from "./governments";
import type { PlanView } from "./plan";

/** What the reader's own file knows a plan by. */
export const planKey = (government: Government, event: LifeEvent) => `${government.id}/${event.id}`;

/** The choice as a question: only for who names what they want. */
const asField = ({ id, title, options }: NonNullable<PlanAsk["choice"]>): PlanQuestion => ({
  id,
  ask: { en: `${title.en} (only if they name one of these themselves)` },
  options,
});

/** What someone says about their move, as answers: the questions themselves are the fields. */
export function planForm(government: Government, event: LifeEvent, plan: PlanAsk): FormTarget {
  return {
    key: planKey(government, event),
    name: `${event.title.en} (${government.place.en})`,
    fields: [
      {
        name: "day",
        label: plan.day.en,
        type: "date",
        hint: `Only if the person names a day; without a year, the ${plan.past ? "last such day before" : "next such day after"} today`,
      },
      ...[...plan.questions, ...(plan.choice ? [asField(plan.choice)] : [])].map((q) => ({
        name: q.id,
        label: q.ask.en,
        type: q.several ? ("multiselect" as const) : ("select" as const),
        options: q.options.map((o) => ({ value: o.id, label: o.label.en })),
        hint: q.options
          .map((o) => `${o.id}: ${o.label.en}${o.means ? ` (${o.means})` : ""}`)
          .join("; "),
      })),
    ],
    instructions: [
      "The person may write in any language.",
      "Answer only what they said or what follows from it with certainty; leave every other field empty.",
      "A passport follows only from a nationality or passport they state, never from where they live or their language.",
      `They live in or are moving to or from ${government.place.en}. A quarter of it is part of it.`,
    ],
  };
}
/** Every plan's form, for the server that fills them. */
export const PLAN_FORMS: readonly FormTarget[] = GOVERNMENTS.flatMap((g) =>
  eventsOf(g).flatMap((e) => (e.plan ? [planForm(g, e, e.plan)] : [])),
);

export function planView(
  government: Government,
  event: LifeEvent,
  locale: string,
): PlanView | null {
  const { plan } = event;
  if (!plan) return null;
  const say = (text: Parameters<typeof textIn>[0]) => textIn(text, locale);
  const { key, fields } = planForm(government, event, plan);
  return {
    key,
    title: `${say(event.title)}: ${say(government.place)}`,
    href: eventPath(government, event.id),
    day: say(plan.day),
    past: plan.past ?? false,
    example: say(plan.example),
    questions: plan.questions.map((q) => ({
      id: q.id,
      ask: say(q.ask),
      ...(q.hint && { hint: say(q.hint) }),
      several: Boolean(q.several),
      options: q.options.map((o) => ({ id: o.id, label: say(o.label) })),
      ...(q.if && { if: q.if }),
    })),
    ...(plan.choice && {
      choice: {
        id: plan.choice.id,
        title: say(plan.choice.title),
        options: plan.choice.options.map((o) => ({
          id: o.id,
          label: say(o.label),
          gist: say(o.gist),
        })),
        rules: plan.choice.rules.map((r) => ({ ...r, why: say(r.why) })),
      },
    }),
    facts: (event.facts ?? []).map((f) => ({
      label: say(f.label),
      of: f.of.map((o) => ({ if: o.if, text: say(o.text) })),
    })),
    steps: event.steps.map((step, i) => {
      const process = step.process ? processById(step.process) : null;
      const title = step.title ?? process?.title;
      return {
        id: step.id ?? step.process ?? String(i),
        when: say(step.when),
        title: title ? say(title) : say(step.when),
        href: process && processPath(process.id, government),
        // A step with a name and words of its own says what it is; the process would say another thing.
        body: process && !(step.title && step.note) ? say(process.body) : null,
        note: step.note ? say(step.note) : null,
        bring: (step.bring ?? process?.bring ?? []).map(say),
        links: (step.links ?? process?.links.slice(0, 1) ?? []).map((l) => ({
          label: say(l.label),
          url: l.url,
        })),
        ...(step.if && { if: step.if }),
        ...(step.due && { due: step.due }),
        ...(step.letter && { letter: step.letter }),
        ...(step.papers && { papers: papersPath(government, step.papers) }),
      };
    }),
    form: { key, fields },
  };
}
