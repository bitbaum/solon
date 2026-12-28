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
  askedOf,
  chosen,
  comingDay,
  counted,
  DAY,
  factsOf,
  firstOpen,
  NONE,
  nextOf,
  planOf,
  type Planned,
  type PlanView,
} from "@/lib/government/plan";
import { download } from "./download";
import OneAtATime, { Pick } from "./one-at-a-time";
import PlanStep from "./plan-step";
import SayIt, { FORMS_ENDPOINT } from "./say-it";

type Mine = Omit<SavedPlan, "key" | "title" | "href" | "steps">;
const NEW: Mine = { answers: {}, done: [] };
/** Where the reader is: at a question they went back to, or past all of them at the steps. */
type At = { question: string } | "steps" | null;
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
 * What happens in a life as the reader's own plan. First one short question at
 * a time, or the whole of it said in a sentence; then what it comes to, the one
 * next step, and the rest folded away. Only the sentence goes to a model;
 * answers and addresses stay on the device.
 */
export default function LifePlan({ plan }: { plan: PlanView }) {
  const t = useTranslations("Government.plan");
  const write = useTranslations("Government.write");
  const format = useFormatter();
  const fileText = useFileText();
  const file = useMemo(() => readFile(fileText), [fileText]);
  const saved = file.plans.find((p) => p.key === plan.key);
  const now = today();

  const [at, setAt] = useState<At>(null);

  const mine: Mine = saved ?? NEW;
  const answers = counted(plan, mine.answers);
  const planned = planOf(plan.steps, { ...mine, answers }, now);
  const next = nextOf(planned) ?? planned.find((p) => p.state !== "done") ?? null;
  const asked = askedOf(plan, mine.answers);
  const asking = at === "steps" ? null : at ? at.question : firstOpen(asked, mine);
  const place = asked.indexOf(asking ?? "");
  const question = plan.questions.find((q) => q.id === asking);
  const outcome = chosen(plan.choice, answers);
  const facts = factsOf(plan.facts, answers);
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
        steps: planOf(plan.steps, { ...after, answers: counted(plan, after.answers) }, today())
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
        answers: {
          ...before.answers,
          ...answersFrom([...plan.questions, ...(plan.choice ? [plan.choice] : [])], said),
        },
        ...(isDay(said.day) && { day: comingDay(said.day, now, plan.past) }),
      }));
      setAt(null);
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
  const answer = (id: string, said: readonly string[]) => {
    keep((before) => ({ answers: { ...before.answers, [id]: said } }));
    const several = plan.questions.find((q) => q.id === id)?.several;
    form.setValue(id, several ? [...said] : (said[0] ?? ""));
  };
  /** What was answered, in the words of the answers. */
  const saidTo = (id: string): string =>
    id === DAY
      ? mine.day
        ? date(mine.day)
        : ""
      : (plan.questions.find((q) => q.id === id)?.options ?? [])
          .filter((o) => mine.answers[id]?.includes(o.id))
          .map((o) => o.label)
          .join(", ");
  const askOf = (id: string) =>
    id === DAY ? plan.day : (plan.questions.find((q) => q.id === id)?.ask ?? "");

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

  if (asking)
    return (
      <div className="space-y-6" data-life-plan={plan.key}>
        {place === 0 && (
          <div className="space-y-3 border-b border-subtle pb-6">
            <h2 className="font-semibold text-fg-primary">{t("say")}</h2>
            <SayIt
              form={form}
              filled={Boolean(saved)}
              placeholder={plan.example}
              change={t("change")}
              undoable={false}
            />
          </div>
        )}
        <OneAtATime
          id={asking}
          at={place + 1}
          of={asked.length}
          title={askOf(asking)}
          hint={question?.hint}
          onBack={place > 0 ? () => setAt({ question: asked[place - 1]! }) : undefined}
        >
          {question ? (
            <div className="space-y-3">
              {question.options.map((o) => (
                <Pick
                  key={o.id}
                  label={o.label}
                  on={mine.answers[question.id]?.includes(o.id) ?? false}
                  onPick={() => {
                    const said = question.several
                      ? (answered(question, o.id, mine.answers)[question.id] ?? [])
                      : [o.id];
                    answer(question.id, said);
                    // Several can be true, so only "none of these" goes on by itself.
                    setAt(
                      question.several && !said.includes(NONE) ? { question: question.id } : null,
                    );
                  }}
                />
              ))}
            </div>
          ) : (
            <input
              type="date"
              aria-label={plan.day}
              value={mine.day ?? ""}
              onChange={(e) => {
                const day = isDay(e.target.value) ? e.target.value : undefined;
                form.setValue(DAY, day ?? "");
                // Stay here while the day is typed; the button goes on.
                setAt({ question: DAY });
                keep(() => ({ day }));
              }}
              className="field min-h-11 sm:max-w-xs"
            />
          )}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {(question ? question.several && mine.answers[question.id]?.length : mine.day) ? (
              <button type="button" className="btn-primary min-h-11" onClick={() => setAt(null)}>
                {t("go")}
              </button>
            ) : (
              <button
                type="button"
                className={ACTION}
                onClick={() => {
                  answer(asking, []);
                  setAt(null);
                }}
              >
                {t("unsure")}
              </button>
            )}
          </div>
        </OneAtATime>
        <p className="text-sm">
          <button
            type="button"
            className={ACTION}
            onClick={() => {
              // The rest is passed over, so the steps are not every step there is.
              keep((before) => ({
                answers: { ...Object.fromEntries(asked.map((id) => [id, []])), ...before.answers },
              }));
              setAt("steps");
            }}
          >
            {t("toSteps")}
          </button>
        </p>
      </div>
    );

  return (
    <div className="space-y-8" data-life-plan={plan.key}>
      {plan.choice && outcome && (
        <section
          className="space-y-4 rounded-surface border border-default bg-surface-base p-5 sm:p-6"
          aria-labelledby="plan-fits"
          data-outcome={outcome.option.id}
        >
          <div className="space-y-2">
            <p className="text-sm text-fg-secondary">{plan.choice.title}</p>
            <h2 id="plan-fits" className="headline text-2xl text-fg-primary">
              {outcome.option.label}
            </h2>
            <p className="text-fg-primary">{outcome.why}</p>
          </div>
          {facts.length > 0 && (
            <dl className="space-y-3 text-sm">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt className="text-fg-tertiary">{f.label}</dt>
                  <dd className="text-fg-primary">{f.text}</dd>
                </div>
              ))}
            </dl>
          )}
          <Disclosure title={t("others")}>
            <div className="space-y-3">
              {plan.choice.options.map((o) => (
                <Pick
                  key={o.id}
                  label={o.label}
                  gist={o.gist}
                  on={o.id === outcome.option.id}
                  onPick={() =>
                    // Back to what the answers say: from then on it follows them again.
                    answer(plan.choice!.id, o.id === outcome.suggested ? [] : [o.id])
                  }
                />
              ))}
            </div>
          </Disclosure>
        </section>
      )}
      {next ? (
        <section
          className="space-y-4 rounded-surface border border-strong bg-surface-base p-5 sm:p-6"
          aria-labelledby="plan-next"
          data-step={next.step.id}
          data-next
        >
          <div className="space-y-1">
            <p className="text-sm text-fg-secondary" role="status">
              {t("nextStep")} · {t("progress", { done, all: planned.length })}
            </p>
            <h2 id="plan-next" className="headline text-2xl text-fg-primary">
              {next.step.title}
            </h2>
            <p className="text-sm text-fg-secondary">
              {next.state === "late" && <strong className="text-fg-primary">{t("late")} </strong>}
              {dates(next)}
            </p>
          </div>
          <PlanStep
            key={next.step.id}
            item={next}
            inLetters={inLetters}
            onDone={() => tick(next.step.id)}
          />
        </section>
      ) : (
        <p className="text-lg font-semibold text-fg-primary" role="status">
          {t("allDone")}
        </p>
      )}

      <section className="space-y-3" aria-labelledby="plan-steps">
        <h2 id="plan-steps" className="headline text-2xl text-fg-primary">
          {t("steps")}
        </h2>
        <ol className="space-y-2">
          {planned
            .filter((p) => p !== next)
            .map((item) => (
              <li key={item.step.id} data-step={item.step.id} data-state={item.state}>
                <Disclosure
                  title={item.state === "done" ? `✓ ${item.step.title}` : item.step.title}
                  hint={
                    item.state === "done"
                      ? t("done")
                      : item.state === "late"
                        ? `${t("late")} ${dates(item)}`
                        : dates(item)
                  }
                >
                  <PlanStep item={item} inLetters={inLetters} onDone={() => tick(item.step.id)} />
                </Disclosure>
              </li>
            ))}
        </ol>
        {mine.day && (
          <button type="button" className="btn-secondary min-h-11" onClick={toCalendar}>
            {t("calendar")}
          </button>
        )}
      </section>

      <Disclosure title={t("yours")} hint={t("yoursHint")}>
        <div className="space-y-5">
          <dl className="space-y-3">
            {asked.map((id) => (
              <div key={id} className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <dt className="text-xs text-fg-tertiary">{askOf(id)}</dt>
                  <dd className="text-fg-primary">{saidTo(id) || t("unanswered")}</dd>
                </div>
                <button
                  type="button"
                  className={`${ACTION} shrink-0`}
                  aria-label={t("editWith", { question: askOf(id) })}
                  onClick={() => setAt({ question: id })}
                >
                  {t("edit")}
                </button>
              </div>
            ))}
          </dl>
          <SayIt
            form={form}
            filled={Boolean(saved)}
            placeholder={plan.example}
            change={t("change")}
            undoable={false}
          />
        </div>
      </Disclosure>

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
          <button
            type="button"
            className={ACTION}
            onClick={() => {
              removePlan(plan.key);
              setAt(null);
            }}
          >
            {t("restart")}
          </button>
        )}
      </div>
    </div>
  );
}
