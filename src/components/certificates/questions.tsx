"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { TextBox } from "@/components/chat/text-box";
import type { Problem } from "@/lib/certificates/actions";
import ListenButton from "./listen-button";
import { BIG } from "./look";

export interface Question {
  /** Also the problem the server names when this answer will not do. */
  key: string;
  ask: string;
  hint?: string;
  /** The question in one or two words, for the last look. */
  short: string;
  /** One line where absent. */
  lines?: boolean;
  /** Answers to press instead of writing; `stop` is what is said where it ends there. */
  options?: readonly { value: string; label: string; stop?: string }[];
  /** An answer many give, written for them by one press. */
  quick?: string;
}
type Values = Record<string, string>;

/**
 * Questions, one to a screen, then everything once more with one button. An
 * answer that is known already is not asked for: whoever said it all at the
 * start sees only the last look.
 */
export default function Questions({
  questions,
  known = {},
  save,
  send,
}: {
  questions: readonly Question[];
  known?: Values;
  /** The words on the last button. */
  save: string;
  send: (values: Values) => Promise<Problem | null>;
}) {
  const t = useTranslations("Certificates");
  const id = useId();
  const [values, setValues] = useState<Values>(known);
  const has = (v: Values, q: Question) =>
    q.options ? q.options.some((o) => o.value === v[q.key] && !o.stop) : Boolean(v[q.key]?.trim());
  const firstOpen = (v: Values) => {
    const i = questions.findIndex((q) => !has(v, q));
    return i < 0 ? questions.length : i;
  };
  const [at, setAt] = useState(() => firstOpen(known));
  const [problem, setProblem] = useState<Problem | null>(null);
  const [halt, setHalt] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const q = questions[at];

  // The next question starts at the top of the screen, and a screen reader starts there too.
  const top = useRef<HTMLHeadingElement>(null);
  const before = useRef(at);
  useEffect(() => {
    if (before.current === at) return;
    before.current = at;
    top.current?.focus({ preventScroll: true });
    top.current?.parentElement?.scrollIntoView({ block: "start" });
  }, [at]);

  const go = (to: number) => {
    setProblem(null);
    setHalt(null);
    setAt(to);
  };
  const next = (v: Values) => {
    if (q && !has(v, q)) setProblem(q.key as Problem);
    else go(firstOpen(v));
  };
  const answer = (value: string) => {
    const v = { ...values, [q!.key]: value };
    setValues(v);
    const stop = q!.options?.find((o) => o.value === value)?.stop;
    if (stop) setHalt(stop);
    else next(v);
  };
  async function finish() {
    setBusy(true);
    const refused = await send(values).catch(() => "failed" as const);
    setBusy(false);
    if (!refused) return;
    const about = questions.findIndex(
      (x) => x.key === refused || (refused === "official" && x.key === "name"),
    );
    if (about >= 0) setAt(about);
    setProblem(refused);
  }
  const said = problem && (
    <p role="alert" className="text-lg font-semibold text-fg-primary">
      {t(`problems.${problem}`)}
    </p>
  );

  if (!q)
    return (
      <section className="scroll-mt-24 space-y-6" data-review>
        <h2 ref={top} tabIndex={-1} className="headline text-3xl text-fg-primary outline-none">
          {t("review")}
        </h2>
        <dl className="divide-y divide-subtle border-y border-subtle">
          {questions.map((x, i) => (
            <div key={x.key} className="flex items-start justify-between gap-4 py-4">
              <div className="min-w-0">
                <dt className="text-base text-fg-secondary">{x.short}</dt>
                <dd className="whitespace-pre-line text-lg text-fg-primary [overflow-wrap:anywhere]">
                  {x.options?.find((o) => o.value === values[x.key])?.label ?? values[x.key]}
                </dd>
              </div>
              <button
                type="button"
                className="btn-secondary min-h-12 shrink-0 text-base"
                onClick={() => go(i)}
              >
                {t("change")}
                <span className="sr-only"> {x.short}</span>
              </button>
            </div>
          ))}
        </dl>
        {said}
        <button
          type="button"
          className={`btn-primary ${BIG}`}
          disabled={busy}
          onClick={() => void finish()}
        >
          {busy ? t("busy") : save}
        </button>
      </section>
    );

  return (
    <section className="scroll-mt-24 space-y-6" data-question={q.key} key={q.key}>
      <p className="text-base text-fg-secondary">
        {t("step", { n: at + 1, all: questions.length })}
      </p>
      <h2
        ref={top}
        tabIndex={-1}
        id={`${id}-q`}
        className="headline text-3xl text-fg-primary outline-none"
      >
        {q.ask}
      </h2>
      {q.hint && <p className="whitespace-pre-line text-lg text-fg-secondary">{q.hint}</p>}
      <ListenButton
        text={[q.ask, q.hint, ...(q.options?.map((o) => o.label) ?? [])].filter(Boolean).join(". ")}
      />
      {q.options ? (
        <div className="space-y-3" role="group" aria-labelledby={`${id}-q`}>
          {q.options.map((o) => (
            <button
              key={o.value}
              type="button"
              aria-pressed={values[q.key] === o.value}
              className={`btn-secondary ${BIG}`}
              onClick={() => answer(o.value)}
            >
              {o.label}
            </button>
          ))}
        </div>
      ) : (
        <>
          <TextBox
            id={`${id}-a`}
            ariaLabel={q.ask}
            multiline={q.lines ?? false}
            rows={q.lines ? 4 : 1}
            value={values[q.key] ?? ""}
            onValueChange={(text) => setValues((v) => ({ ...v, [q.key]: text }))}
            onSubmit={() => next(values)}
          />
          {q.quick && (
            <button
              type="button"
              className={`btn-secondary ${BIG}`}
              onClick={() => answer(q.quick!)}
            >
              {q.quick}
            </button>
          )}
        </>
      )}
      {halt && (
        <p role="alert" className="text-lg font-semibold text-fg-primary">
          {halt}
        </p>
      )}
      {said}
      {!q.options && (
        <button type="button" className={`btn-primary ${BIG}`} onClick={() => next(values)}>
          {t("next")}
        </button>
      )}
      {at > 0 && (
        <button type="button" className={`btn-secondary ${BIG}`} onClick={() => go(at - 1)}>
          {t("back")}
        </button>
      )}
    </section>
  );
}
