// experience-exempt: the box at the top takes speech; addresses stay on the device
"use client";

import { useMemo, useState } from "react";
import { useFormatter, useTranslations } from "next-intl";
import { useAiForm } from "@bitbaum/ai-kit/react";
import Disclosure from "@/components/ui/disclosure";
import { Link } from "@/i18n/navigation";
import { longDate } from "@/lib/law/amend/letter";
import { calendar, isDay } from "@/lib/government/days";
import {
  editPlan,
  readFile,
  removePlan,
  today,
  useFileText,
  type SavedPlan,
} from "@/lib/government/my-file";
import {
  answered,
  answersFrom,
  comingDay,
  filled,
  nextOf,
  planOf,
  type Planned,
  type PlanView,
} from "@/lib/government/plan";
import { download } from "./download";
import OfficeLetter from "./office-letter";
import SayIt, { FORMS_ENDPOINT } from "./say-it";

const OUTSIDE = { target: "_blank", rel: "noopener noreferrer" } as const;
type Mine = Pick<SavedPlan, "answers" | "done" | "day" | "street" | "town">;
const NEW: Mine = { answers: {}, done: [] };
const ACTION = "inline-flex min-h-11 items-center underline underline-offset-4";

/** One of the reader's details with a button that copies it, for the forms of offices. */
function Copy({ label, value }: { label: string; value: string }) {
  const t = useTranslations("Government.plan");
  const [copied, setCopied] = useState(false);
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4">
      <span>
        <span className="text-fg-tertiary">{label}:</span> {value}
      </span>
      <button
        type="button"
        className={ACTION}
        onClick={() =>
          navigator.clipboard.writeText(value).then(
            () => setCopied(true),
            () => setCopied(false),
          )
        }
      >
        <span role="status">{t(copied ? "copied" : "copy")}</span>
        <span className="sr-only"> {label}</span>
      </button>
    </li>
  );
}

/**
 * What happens in a life as the reader's own plan: said once, or tapped, and
 * every step that is theirs with its date, papers, form and letter. Only the
 * sentence they say goes to a model; answers and addresses stay on the device.
 */
export default function LifePlan({ plan }: { plan: PlanView }) {
  const t = useTranslations("Government.plan");
  const write = useTranslations("Government.write");
  const format = useFormatter();
  const fileText = useFileText();
  const file = useMemo(() => readFile(fileText), [fileText]);
  const saved = file.plans.find((p) => p.key === plan.key);
  const now = today();

  const mine: Mine = saved ?? NEW;
  const planned = planOf(plan.steps, mine, now);
  const next = nextOf(planned);
  const done = planned.filter((p) => p.state === "done").length;

  const keep = (change: (before: Mine) => Partial<Mine>) =>
    editPlan(plan.key, (stored) => {
      const before = stored ?? NEW;
      const after = { ...before, ...change(before) };
      return {
        ...after,
        key: plan.key,
        title: plan.title,
        href: plan.href,
        // Only what is certainly theirs is said on other pages.
        steps: planOf(plan.steps, after, today())
          .filter((p) => p.sure)
          .map(({ step, by }) => ({ id: step.id, title: step.title, ...(by && { by }) })),
      };
    });

  const form = useAiForm({
    target: plan.form.key,
    fields: plan.form.fields,
    endpoint: FORMS_ENDPOINT,
    pageContext: () => `Today is ${now}. ${plan.title}`,
    // Only what this sentence said: anything else may have been tapped since.
    onApplied: (values, changed) => {
      const said = Object.fromEntries(changed.map((name) => [name, values[name]]));
      keep((before) => ({
        answers: { ...before.answers, ...answersFrom(plan.questions, said) },
        ...(isDay(said.day) && { day: comingDay(said.day, now, plan.past) }),
      }));
    },
  });

  const date = (day: string) =>
    format.dateTime(new Date(`${day}T12:00:00Z`), { dateStyle: "long", timeZone: "UTC" });
  const dates = ({ from, by, step }: Planned) =>
    from && by
      ? t("between", { from: date(from), by: date(by) })
      : by
        ? t("by", { date: date(by) })
        : from
          ? t("from", { date: date(from) })
          : step.when;
  const oldAddress = [file.writer?.street, file.writer?.town].filter(Boolean).join(", ");
  const newAddress = [mine.street, mine.town].filter(Boolean).join(", ");
  const inLetters = {
    day: mine.day && longDate(mine.day, "de"),
    old: oldAddress,
    new: newAddress,
  };
  /** Whether a letter needs an address that is still to come: only a move has one. */
  const moves = plan.steps.some((s) => s.letter?.text.includes("{new}"));
  const details = [
    [write("name"), file.writer?.name],
    [t("oldAddress"), oldAddress],
    [t("newAddress"), moves && newAddress],
    [plan.day, mine.day && mine.day.split("-").reverse().join(".")],
  ].filter((d): d is [string, string] => Boolean(d[1]));
  const open = [
    ...(mine.day ? [] : [plan.day]),
    ...plan.questions.filter((q) => !mine.answers[q.id]?.length).map((q) => q.ask),
  ];

  function toCalendar() {
    const days = planned.flatMap(({ step, by, state }) =>
      by && state !== "done"
        ? [
            {
              id: `${plan.key}/${step.id}`,
              day: by,
              summary: step.title,
              description: [step.when, step.note, ...step.links.map((l) => l.url)]
                .filter(Boolean)
                .join("\n"),
            },
          ]
        : [],
    );
    download(calendar(days, now), "plan.ics", "text/calendar");
  }
  const tick = (id: string) =>
    keep(({ done }) => ({
      done: done.includes(id) ? done.filter((d) => d !== id) : [...done, id],
    }));

  return (
    <div className="space-y-8" data-life-plan={plan.key}>
      <section className="space-y-5" aria-label={t("yours")}>
        <SayIt
          form={form}
          filled={Boolean(saved)}
          placeholder={plan.example}
          change={t("change")}
          undoable={false}
        />
        <label className="flex flex-col gap-1 text-sm text-fg-secondary sm:max-w-xs">
          {plan.day}
          <input
            type="date"
            value={mine.day ?? ""}
            onChange={(e) => {
              const day = isDay(e.target.value) ? e.target.value : undefined;
              form.setValue("day", day ?? "");
              keep(() => ({ day }));
            }}
            className="field min-h-11"
          />
        </label>
        {plan.questions.map((q) => (
          <fieldset key={q.id} className="space-y-2">
            <legend className="text-sm text-fg-secondary">{q.ask}</legend>
            <div className="flex flex-wrap gap-2">
              {q.options.map((o) => {
                const on = mine.answers[q.id]?.includes(o.id) ?? false;
                return (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      const now = answered(q, o.id, mine.answers)[q.id] ?? [];
                      form.setValue(q.id, q.several ? now : (now[0] ?? ""));
                      keep(({ answers }) => ({ answers: { ...answers, [q.id]: now } }));
                    }}
                    className={`${on ? "btn-primary" : "btn-secondary"} min-h-11`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </section>

      <section className="space-y-4" aria-labelledby="plan-steps">
        <h2 id="plan-steps" className="headline text-2xl text-fg-primary">
          {t("steps")}
        </h2>
        {saved && (
          <div className="space-y-1 text-sm text-fg-secondary" role="status">
            {next && next.state !== "open" && (
              <p className="text-base font-semibold text-fg-primary" data-next>
                {t("next", { step: next.step.title })} {dates(next)}
              </p>
            )}
            <p>{t("progress", { done, all: planned.length })}</p>
            {open.length > 0 && <p>{t("open", { questions: open.join(" ") })}</p>}
          </div>
        )}
        <ol className="space-y-3">
          {planned.map((item) => {
            const { step, state } = item;
            return (
              <li
                key={step.id}
                className="space-y-3 rounded-surface border border-default bg-surface-base p-5"
                data-step={step.id}
                data-state={state}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm text-fg-secondary">
                      {state === "late" && (
                        <strong className="text-fg-primary">{t("late")} </strong>
                      )}
                      {dates(item)}
                    </p>
                    <h3 className="text-lg font-semibold text-fg-primary">
                      {step.href ? (
                        <Link href={step.href} className={ACTION}>
                          {step.title}
                        </Link>
                      ) : (
                        step.title
                      )}
                    </h3>
                  </div>
                  <label className="flex min-h-11 shrink-0 items-center gap-2 text-sm text-fg-secondary">
                    <input
                      type="checkbox"
                      checked={state === "done"}
                      onChange={() => tick(step.id)}
                      className="size-5"
                      aria-label={t("doneWith", { step: step.title })}
                    />
                    {t("done")}
                  </label>
                </div>
                {state !== "done" && (
                  <>
                    {step.body && <p className="text-fg-secondary">{step.body}</p>}
                    {step.note && <p className="text-fg-primary">{step.note}</p>}
                    {step.links.length > 0 && (
                      <ul className="flex flex-wrap gap-x-5 text-sm">
                        {step.links.map((l) => (
                          <li key={l.url}>
                            <a href={l.url} className={ACTION} {...OUTSIDE}>
                              {l.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                    {step.bring.length > 0 && (
                      <Disclosure title={t("bring")} hint={step.bring.length}>
                        <ul className="list-disc space-y-1 pl-5 text-fg-primary">
                          {step.bring.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      </Disclosure>
                    )}
                    {step.letter && (
                      <Disclosure title={t("letter")}>
                        <OfficeLetter
                          key={Object.values(inLetters).join("|")}
                          recipient={step.letter.to ?? NOBODY}
                          email={step.letter.email ?? null}
                          about={filled(step.letter.subject, inLetters)}
                          message={filled(step.letter.text, inLetters)}
                          ready
                        />
                      </Disclosure>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ol>
        {mine.day && (
          <button type="button" className="btn-secondary min-h-11" onClick={toCalendar}>
            {t("calendar")}
          </button>
        )}
      </section>

      <Disclosure title={t("details")} hint={moves ? t("detailsHint") : undefined}>
        <div className="space-y-4">
          {moves && (
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["street", write("street")],
                  ["town", write("town")],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex flex-col gap-1 text-sm text-fg-secondary">
                  {t("newOne", { field: label })}
                  <input
                    type="text"
                    value={mine[key] ?? ""}
                    onChange={(e) => {
                      const { value } = e.target;
                      keep(() => ({ [key]: value }));
                    }}
                    maxLength={200}
                    autoComplete="off"
                    className="field min-h-11"
                  />
                </label>
              ))}
            </div>
          )}
          {details.length > 0 && (
            <ul className="text-sm text-fg-primary">
              {details.map(([label, value]) => (
                <Copy key={label} label={label} value={value} />
              ))}
            </ul>
          )}
          <p className="text-sm">
            <Link href="/government/mine" className={ACTION}>
              {t(file.writer ? "changeMine" : "addMine")}
            </Link>
          </p>
        </div>
      </Disclosure>

      <div className="space-y-2 text-xs text-fg-tertiary">
        <p>{t("onDevice")}</p>
        {saved && (
          <button type="button" className={ACTION} onClick={() => removePlan(plan.key)}>
            {t("restart")}
          </button>
        )}
      </div>
    </div>
  );
}
const NOBODY: readonly string[] = [];
