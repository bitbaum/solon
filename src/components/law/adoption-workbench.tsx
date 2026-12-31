"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { TextBox } from "@/components/chat/text-box";
import { provisionHash, redline, type Change } from "@/lib/law/amend/changes";
import type { MisfitName } from "@/lib/law/adopt/misfits";
import { useDraft } from "./draft-store";
import Redline from "./redline";

/** One provision of the draft that still names what is the model's own. */
export interface OpenQuestion {
  path: string;
  heading: string;
  /** The model's text, which a change is pinned to. */
  base: string;
  /** The draft's text now: the model's, or the wording an earlier revision gave it. */
  text: string;
  marks: { start: number; end: number }[];
  names: Pick<MisfitName, "name" | "targetCalls">[];
}

type Decision = { op: "replace"; text: string } | { op: "repeal" } | { op: "keep" };

interface WorkbenchProps {
  adoptionId: string;
  /** The latest revision: what the decisions are made on, and what the next one follows. */
  revision: number;
  lang: string;
  title: string;
  rationale: string;
  /** The changes the latest revision already makes. */
  saved: readonly Change[];
  questions: readonly OpenQuestion[];
  /** The place the draft is for, in the reader's language. */
  place: string;
}

/** The text with the names it carries set apart: by weight and a line, never by colour alone. */
function Marked({ text, marks }: Pick<OpenQuestion, "text" | "marks">) {
  const parts: { text: string; marked: boolean }[] = [];
  let at = 0;
  for (const mark of marks) {
    if (mark.start > at) parts.push({ text: text.slice(at, mark.start), marked: false });
    parts.push({ text: text.slice(mark.start, mark.end), marked: true });
    at = mark.end;
  }
  if (at < text.length) parts.push({ text: text.slice(at), marked: false });
  return (
    <p className="whitespace-pre-line text-lg leading-relaxed text-fg-secondary [overflow-wrap:anywhere]">
      {parts.map((part, i) =>
        part.marked ? (
          <mark
            key={i}
            className="bg-transparent font-semibold text-fg-primary underline decoration-2 underline-offset-4"
          >
            {part.text}
          </mark>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </p>
  );
}

/**
 * The open questions of a draft, one at a time (design:
 * docs/design/2026-12-law-as-model.md, "Misfits"): a provision that still
 * names what is the model's own, and three choices: other words, remove it,
 * or keep it. Nothing is decided for the person. Decisions are held in this
 * tab until they are saved together as the draft's next revision; a kept
 * provision is not a change and stays counted as open.
 */
export default function AdoptionWorkbench(props: WorkbenchProps) {
  const t = useTranslations("Adopt.work");
  const locale = useLocale();
  const router = useRouter();
  const { questions } = props;
  const empty = useMemo(() => ({}) as Record<string, Decision>, []);
  const [decisions, setDecisions, clearDecisions] = useDraft<Record<string, Decision>>(
    `solon:adopt:${props.adoptionId}:${props.revision}`,
    empty,
  );
  const [at, setAt] = useState(0);
  const [editing, setEditing] = useState<{
    text: string;
    suggested: boolean;
    still: string[];
  } | null>(null);
  const [asking, setAsking] = useState(false);
  const [noSuggestion, setNoSuggestion] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const question = questions[Math.min(at, questions.length - 1)];
  const pending = Object.entries(decisions).filter(([, d]) => d.op !== "keep");
  const through = questions.length > 0 && questions.every((q) => decisions[q.path]);

  const move = (to: number) => {
    setAt(Math.min(Math.max(to, 0), questions.length - 1));
    setEditing(null);
    setNoSuggestion(false);
  };
  const decide = (path: string, decision: Decision) => {
    setDecisions((prev) => ({ ...prev, [path]: decision }));
    // On to the next one nothing has been decided for; the last one stays in view.
    const next = questions.findIndex((q, i) => i > at && !decisions[q.path] && q.path !== path);
    move(next >= 0 ? next : at);
  };
  const undo = (path: string) =>
    setDecisions((prev) => Object.fromEntries(Object.entries(prev).filter(([p]) => p !== path)));

  async function suggest(path: string) {
    setAsking(true);
    setNoSuggestion(false);
    try {
      const res = await fetch("/api/v1/law/adoptions/suggest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ adoption: props.adoptionId, path }),
      });
      const body = (await res.json().catch(() => ({}))) as {
        suggestion?: string;
        stillNames?: string[];
      };
      if (!res.ok || !body.suggestion) return setNoSuggestion(true);
      // Into the box, marked as a suggestion: only "Take this wording" makes it a decision.
      setEditing({ text: body.suggestion, suggested: true, still: body.stillNames ?? [] });
    } catch {
      setNoSuggestion(true);
    } finally {
      setAsking(false);
    }
  }

  async function save() {
    setBusy(true);
    setError(null);
    const decided = new Set(pending.map(([path]) => path));
    const baseOf = new Map(questions.map((q) => [q.path, q.base]));
    const changes: Change[] = [
      ...props.saved.filter((c) => c.op === "insert" || !decided.has(c.path)),
      ...pending.flatMap(([path, d]): Change[] => {
        const base = baseOf.get(path);
        if (base === undefined || d.op === "keep") return [];
        const baseHash = provisionHash({ text: base });
        return d.op === "repeal"
          ? [{ op: "repeal", path, baseHash }]
          : [{ op: "replace", path, baseHash, text: d.text }];
      }),
    ];
    try {
      const res = await fetch(`/api/v1/law/adoptions/${props.adoptionId}/revisions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lang: props.lang,
          title: props.title,
          rationale: props.rationale,
          changes,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(t("saveFailed", { reason: body.error ?? String(res.status) }));
        return;
      }
      clearDecisions();
      router.refresh();
    } catch {
      setError(t("saveFailed", { reason: "network" }));
    } finally {
      setBusy(false);
    }
  }

  if (!question) return null;
  const decision = decisions[question.path];
  const language = (code: string) =>
    new Intl.DisplayNames([locale], { type: "language" }).of(code) ?? code;
  const list = new Intl.ListFormat(locale, { style: "long", type: "conjunction" });
  const unmatched = question.names.filter((n) => !n.targetCalls).map((n) => n.name);
  const choice = "btn-secondary min-h-12 px-2 text-center";

  return (
    <section aria-labelledby="open-questions" className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <h2 id="open-questions" className="kicker">
          {t("title")}
        </h2>
        <div className="flex items-center gap-1 text-sm text-fg-secondary">
          <button
            type="button"
            onClick={() => move(at - 1)}
            disabled={at === 0}
            aria-label={t("previous")}
            className="inline-flex size-11 items-center justify-center disabled:opacity-30"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <span aria-live="polite" className="tabular-nums">
            {t("step", { at: at + 1, total: questions.length })}
          </span>
          <button
            type="button"
            onClick={() => move(at + 1)}
            disabled={at >= questions.length - 1}
            aria-label={t("next")}
            className="inline-flex size-11 items-center justify-center disabled:opacity-30"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div key={question.path} className="settle space-y-5">
        <h3 className="headline text-2xl">{question.heading}</h3>
        <ul className="space-y-1 text-sm text-fg-secondary">
          {question.names
            .filter((n) => n.targetCalls)
            .map((n) => (
              <li key={n.name}>
                {n.targetCalls?.lang === props.lang
                  ? t("nameThere", {
                      name: n.name,
                      place: props.place,
                      there: n.targetCalls.text,
                    })
                  : t("nameThereLang", {
                      name: n.name,
                      place: props.place,
                      there: n.targetCalls?.text ?? "",
                      language: language(n.targetCalls?.lang ?? props.lang),
                    })}
              </li>
            ))}
          {unmatched.length > 0 && (
            <li>{t("nameNone", { names: list.format(unmatched), place: props.place })}</li>
          )}
        </ul>

        {editing ? (
          <div className="space-y-4">
            <TextBox
              id={`adopt-${question.path}`}
              label={t("editLabel")}
              rows={8}
              value={editing.text}
              onValueChange={(text) => setEditing((e) => (e ? { ...e, text } : e))}
            />
            {editing.suggested && (
              <p className="border-l-2 border-strong pl-3 text-sm text-fg-primary">
                {t("suggested")}
                {editing.still.length > 0 &&
                  ` ${t("suggestStill", { names: editing.still.join(", ") })}`}
              </p>
            )}
            {noSuggestion && <p className="text-sm text-fg-secondary">{t("suggestFailed")}</p>}
            {editing.text.trim() === question.base.trim() ? (
              <p className="text-sm text-fg-tertiary">{t("unchanged")}</p>
            ) : (
              <div className="rounded-control border border-subtle p-4">
                <Redline parts={redline(question.base, editing.text)} />
              </div>
            )}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                className={choice}
                disabled={!editing.text.trim() || editing.text.trim() === question.base.trim()}
                onClick={() => decide(question.path, { op: "replace", text: editing.text })}
              >
                {t("use")}
              </button>
              <button
                type="button"
                className={choice}
                disabled={asking}
                onClick={() => void suggest(question.path)}
              >
                {asking ? t("suggesting") : t("suggest")}
              </button>
              <button type="button" className={choice} onClick={() => setEditing(null)}>
                {t("back")}
              </button>
            </div>
          </div>
        ) : decision ? (
          <div className="space-y-4">
            {decision.op === "replace" ? (
              <Redline parts={redline(question.base, decision.text)} />
            ) : decision.op === "repeal" ? (
              <Redline parts={redline(question.base, "")} />
            ) : (
              <Marked text={question.text} marks={question.marks} />
            )}
            <div className="flex items-center justify-between gap-4 border-t border-subtle pt-3">
              <p className="font-medium text-fg-primary">{t(`decided.${decision.op}`)}</p>
              <button
                type="button"
                onClick={() => undo(question.path)}
                className="min-h-11 text-sm text-fg-secondary underline"
              >
                {t("undo")}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <Marked text={question.text} marks={question.marks} />
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                className={choice}
                onClick={() => setEditing({ text: question.text, suggested: false, still: [] })}
              >
                {t("replace")}
              </button>
              <button
                type="button"
                className={choice}
                onClick={() => decide(question.path, { op: "repeal" })}
              >
                {t("remove")}
              </button>
              <button
                type="button"
                className={choice}
                onClick={() => decide(question.path, { op: "keep" })}
              >
                {t("keep")}
              </button>
            </div>
          </div>
        )}
      </div>

      {through && <p className="text-sm text-fg-secondary">{t("done")}</p>}
      {pending.length > 0 && (
        <div className="space-y-3 border-t border-default pt-5">
          <p className="text-fg-primary">{t("pending", { count: pending.length })}</p>
          <button
            type="button"
            onClick={() => void save()}
            disabled={busy}
            className="btn-primary min-h-12 w-full sm:w-auto"
          >
            {busy ? t("saving") : t("save", { revision: props.revision + 1 })}
          </button>
          <p className="text-sm text-fg-tertiary">{t("keptNote")}</p>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-fg-primary">
          {error}
        </p>
      )}
    </section>
  );
}
