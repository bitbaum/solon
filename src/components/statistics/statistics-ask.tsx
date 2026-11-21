"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { TextBox } from "@/components/chat/text-box";
import { Link } from "@/i18n/navigation";
import { UNITS } from "@/lib/config/places/units";
import type { Metric } from "@/lib/config/places/schema";

type MetricUnit = Metric["unit"];
import type { Scope, StatisticsAnswer } from "@/lib/statistics/ask";

type Answer = StatisticsAnswer & { metric: { key: string; label: string; unit: MetricUnit } };

type State =
  | { phase: "idle" }
  | { phase: "asking" }
  | { phase: "none" }
  | { phase: "error"; message: string }
  | { phase: "done"; answer: Answer };

/**
 * Ask the statistics a question in plain words, typed or spoken ("Which
 * European country spends most on its government?"). The answer is the
 * places themselves, each figure linked to its publisher, and one link that
 * opens the chart of exactly those places. The words are read by a model; the
 * figures are Solon's, never the model's.
 */
export default function StatisticsAsk() {
  const t = useTranslations("Statistics.ask");
  const tu = useTranslations("Statistics");
  const locale = useLocale();
  const [question, setQuestion] = useState("");
  const [state, setState] = useState<State>({ phase: "idle" });

  const run = async () => {
    if (question.trim().length < 3 || state.phase === "asking") return;
    setState({ phase: "asking" });
    try {
      const res = await fetch("/api/v1/statistics/ask", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: question.trim(), locale }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        answer?: Answer | null;
        error?: string;
      };
      if (!res.ok) setState({ phase: "error", message: data.error ?? t("failed") });
      else if (!data.answer || data.answer.rows.length === 0) setState({ phase: "none" });
      else setState({ phase: "done", answer: data.answer });
    } catch {
      setState({ phase: "error", message: t("failed") });
    }
  };

  const scopeName = (scope: Scope) =>
    scope.kind === "all"
      ? t("scope.all")
      : scope.kind === "eu"
        ? t("scope.eu")
        : tu(`groups.${scope.kind}.${scope.id}` as "groups.region.ECS");
  const unitOf = (unit: MetricUnit) => {
    const label = UNITS[unit].label;
    return label ? tu(`units.${label}` as "units.ratio") : "";
  };
  const number = (value: number) =>
    value.toLocaleString(locale, { maximumFractionDigits: Math.abs(value) < 10 ? 2 : 1 });

  return (
    <section className="space-y-3 rounded-surface border border-default bg-surface-raised p-5 sm:p-6">
      <h2 className="mb-0 text-2xl font-semibold text-fg-primary">{t("title")}</h2>
      <p className="mb-0 text-fg-secondary">{t("intro")}</p>
      <TextBox
        label={t("label")}
        multiline={false}
        value={question}
        onValueChange={setQuestion}
        maxLength={300}
        placeholder={t("placeholder")}
        onSubmit={run}
      />
      <button
        type="button"
        onClick={run}
        disabled={state.phase === "asking"}
        className="btn-primary min-h-11"
      >
        {state.phase === "asking" ? t("asking") : t("ask")}
      </button>
      <div aria-live="polite" className="space-y-3">
        {state.phase === "error" && <p className="mb-0 text-fg-secondary">{state.message}</p>}
        {state.phase === "none" && <p className="mb-0 text-fg-secondary">{t("none")}</p>}
        {state.phase === "done" && (
          <div className="space-y-3">
            <p className="mb-0 font-semibold text-fg-primary">
              {t(state.answer.query.order === "highest" ? "highestIn" : "lowestIn", {
                metric: state.answer.metric.label,
                scope: scopeName(state.answer.query.scope),
                of: state.answer.of,
              })}
            </p>
            <ol className="divide-y divide-subtle rounded-surface border border-default bg-surface-base">
              {state.answer.rows.map((r, i) => (
                <li
                  key={r.code}
                  className="grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-x-2 px-3"
                >
                  <span className="text-xs tabular-nums text-fg-tertiary">{i + 1}</span>
                  <span className="truncate text-fg-primary">{r.name}</span>
                  <a
                    href={r.source}
                    rel="noopener"
                    title={t("source")}
                    className="flex min-h-11 items-center gap-2 tabular-nums text-fg-primary underline decoration-dotted underline-offset-4"
                  >
                    {number(r.value)} {unitOf(state.answer.metric.unit)}
                    <span className="text-xs text-fg-tertiary">{r.year}</span>
                  </a>
                </li>
              ))}
            </ol>
            <Link href={state.answer.view} className="btn-secondary min-h-11">
              {t("open")}
            </Link>
            <p className="mb-0 text-xs text-fg-tertiary">{t("how")}</p>
          </div>
        )}
      </div>
    </section>
  );
}
