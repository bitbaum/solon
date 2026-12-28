/** A life event with a plan as the reader's browser gets it: in their language, with the links worked out. */
import type { FormTarget } from "@bitbaum/ai-kit/forms";
import type { LifeEvent, PlanAsk } from "@/lib/config/services/life-event";
import { textIn } from "@/lib/config/services/types";
import {
  eventPath,
  eventsOf,
  GOVERNMENTS,
  processById,
  processPath,
  type Government,
} from "./governments";
import type { PlanView } from "./plan";

const planKey = (government: Government, event: LifeEvent) => `${government.id}/${event.id}`;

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
      ...plan.questions.map((q) => ({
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
      several: Boolean(q.several),
      options: q.options.map((o) => ({ id: o.id, label: say(o.label) })),
    })),
    steps: event.steps.map((step, i) => {
      const process = step.process ? processById(step.process) : null;
      const title = step.title ?? process?.title;
      return {
        id: step.id ?? step.process ?? String(i),
        when: say(step.when),
        title: title ? say(title) : say(step.when),
        href: process && processPath(process.id, government),
        body: process && say(process.body),
        note: step.note ? say(step.note) : null,
        bring: (step.bring ?? process?.bring ?? []).map(say),
        links: (step.links ?? process?.links.slice(0, 1) ?? []).map((l) => ({
          label: say(l.label),
          url: l.url,
        })),
        ...(step.if && { if: step.if }),
        ...(step.due && { due: step.due }),
        ...(step.letter && { letter: step.letter }),
      };
    }),
    form: { key, fields },
  };
}
