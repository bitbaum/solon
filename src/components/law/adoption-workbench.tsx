"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { TextBox } from "@/components/chat/text-box";
import type { VocabularyKind } from "@/lib/config/law/vocabulary";
import { redline, type Change } from "@/lib/law/amend/changes";
import { findMisfits, type MisfitName, type Vocabulary } from "@/lib/law/adopt/misfits";
import {
  changesFrom,
  provisionsNaming,
  replaceTerm,
  withTermReplaced,
  workingText,
  type Decision,
} from "@/lib/law/adopt/terms";
import { useDraft } from "./draft-store";
import { addToProgramme } from "./programme-client";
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
  names: Pick<MisfitName, "term" | "name" | "targetCalls">[];
}

/** One name the draft still carries, as the saved revision has it. */
export interface OpenTerm {
  term: string;
  kind: VocabularyKind;
  name: string;
}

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
  terms: readonly OpenTerm[];
  /** What the names are read with, so the count moves as the person decides. */
  model: Vocabulary | null;
  target: Vocabulary | null;
  /** The place the draft is for, in the reader's language. */
  place: string;
  /** The author's own programmes that hold this draft: each takes the revision saved here. */
  programmes?: readonly string[];
}

/** What is held in this tab until it is saved: a decision per provision, and the names kept as they are. */
interface Held {
  decisions: Record<string, Decision>;
  kept: Record<string, true>;
}

type View =
  | { at: "names" }
  | { at: "name"; term: string; doing: "choose" | "replace" | "remove" }
  | { at: "walk" };

/** Changed provisions shown before the rest fold away. */
const REVIEW_SHOWN = 3;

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
 * The names a draft still carries, for its author (design:
 * docs/design/2026-12-law-as-model.md, "Decide once per name"). The main way
 * is one decision per name: other words everywhere, remove the provisions, or
 * keep it. Every provision that changed can be read as a redline, edited and
 * put back before anything is saved. The second way is the provisions one at
 * a time. Nothing is decided for the person. Decisions are held in this tab
 * until they are saved together as the draft's next revision; a kept name is
 * not a change and stays counted.
 */
export default function AdoptionWorkbench(props: WorkbenchProps) {
  const t = useTranslations("Adopt.work");
  const tn = useTranslations("Adopt.terms");
  const ts = useTranslations("Adopt.still");
  const locale = useLocale();
  const router = useRouter();
  const { questions } = props;
  const empty = useMemo<Held>(() => ({ decisions: {}, kept: {} }), []);
  const [held, setHeld, clearHeld] = useDraft<Held>(
    `solon:adopt:names:${props.adoptionId}:${props.revision}`,
    empty,
  );
  const { decisions, kept } = held;
  const [view, setView] = useState<View>({ at: "names" });
  const [words, setWords] = useState("");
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

  // The open provisions as they read with what was decided in this tab, and the names still in them.
  const reading = useMemo(() => {
    const provisions = workingText(
      questions.map((q) => ({ id: q.path, heading: q.heading, text: q.text })),
      decisions,
    );
    const input = { provisions, lang: props.lang, model: props.model, target: props.target };
    const report = findMisfits(input);
    return {
      input,
      naming: new Map(
        report.checked ? report.byTerm.map((row) => [row.term, row.provisions] as const) : [],
      ),
    };
  }, [questions, decisions, props.lang, props.model, props.target]);

  const pending = Object.entries(decisions).filter(([, d]) => d.op !== "keep");
  const stillOpen = props.terms.filter(
    (term) => (reading.naming.get(term.term) ?? 0) > 0 && !kept[term.term],
  ).length;

  const setDecisions = (next: (prev: Record<string, Decision>) => Record<string, Decision>) =>
    setHeld((prev) => ({ ...prev, decisions: next(prev.decisions) }));
  const undo = (path: string) =>
    setDecisions((prev) => Object.fromEntries(Object.entries(prev).filter(([p]) => p !== path)));
  const keep = (term: string, on: boolean) =>
    setHeld((prev) => ({
      ...prev,
      kept: on
        ? { ...prev.kept, [term]: true }
        : Object.fromEntries(Object.entries(prev.kept).filter(([k]) => k !== term)),
    }));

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

  function open(term: OpenTerm) {
    const there = questions.flatMap((q) => q.names).find((n) => n.term === term.term)?.targetCalls;
    // The place's own word, where it has one in the draft's language; the person may write another.
    setWords(there && there.lang === props.lang ? there.text : "");
    setView({ at: "name", term: term.term, doing: "choose" });
  }
  function replaceEverywhere(term: string) {
    const edits = replaceTerm({ ...reading.input, term, replacement: words });
    setDecisions((prev) => withTermReplaced(prev, edits));
    keep(term, false);
    setView({ at: "name", term, doing: "choose" });
  }
  function removeEverywhere(term: string) {
    const naming = provisionsNaming(reading.input, term);
    setDecisions((prev) => ({
      ...prev,
      ...Object.fromEntries(naming.map((path) => [path, { op: "repeal" } as Decision])),
    }));
    keep(term, false);
    setView({ at: "name", term, doing: "choose" });
  }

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
    const changes = changesFrom(
      props.saved,
      decisions,
      new Map(questions.map((q) => [q.path, q.base])),
    );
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
      clearHeld();
      setView({ at: "names" });
      for (const programme of props.programmes ?? []) {
        await addToProgramme(programme, props.adoptionId);
      }
      router.refresh();
    } catch {
      setError(t("saveFailed", { reason: "network" }));
    } finally {
      setBusy(false);
    }
  }

  if (questions.length === 0) return null;
  const language = (code: string) =>
    new Intl.DisplayNames([locale], { type: "language" }).of(code) ?? code;
  const list = new Intl.ListFormat(locale, { style: "long", type: "conjunction" });
  const choice = "btn-secondary min-h-12 px-2 text-center";
  const quiet = "min-h-11 text-sm text-fg-secondary underline";

  /** One changed provision: its redline against the model, what to read again, and the way back. */
  const changedRow = (q: OpenQuestion, index: number) => {
    const d = decisions[q.path];
    if (!d || d.op === "keep") return null;
    return (
      <li key={q.path} className="space-y-2 border-t border-subtle pt-4">
        <h4 className="font-medium text-fg-primary">{q.heading}</h4>
        <Redline parts={redline(q.base, d.op === "replace" ? d.text : "")} />
        {d.op === "replace" && d.check && d.check.length > 0 && (
          <p className="border-l-2 border-strong pl-3 text-sm text-fg-primary">
            {tn("check", { found: list.format(d.check) })}
          </p>
        )}
        <div className="flex items-center gap-6">
          {d.op === "replace" && (
            <button
              type="button"
              className={quiet}
              onClick={() => {
                setAt(index);
                setEditing({ text: d.text, suggested: false, still: [] });
                setNoSuggestion(false);
                setView({ at: "walk" });
              }}
            >
              {tn("edit")}
            </button>
          )}
          <button type="button" className={quiet} onClick={() => undo(q.path)}>
            {t("undo")}
          </button>
        </div>
      </li>
    );
  };

  const saveBar = (
    <>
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
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-fg-primary">
          {error}
        </p>
      )}
    </>
  );

  if (view.at === "names")
    return (
      <section aria-labelledby="open-questions" className="space-y-5">
        <div className="space-y-2">
          <h2 id="open-questions" className="kicker">
            {ts("title")}
          </h2>
          <p aria-live="polite" className="headline text-2xl">
            {tn("open", { count: stillOpen })}
          </p>
          <p className="text-sm text-fg-secondary">{tn("lead")}</p>
        </div>
        <ul className="divide-y divide-subtle border-y border-subtle">
          {props.terms.map((term) => {
            const naming = reading.naming.get(term.term) ?? 0;
            return (
              <li key={term.term}>
                <button
                  type="button"
                  onClick={() => open(term)}
                  className="flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left"
                >
                  <span className="min-w-0">
                    <span className="block font-medium text-fg-primary">{term.name}</span>
                    <span className="block text-sm text-fg-tertiary">
                      {ts(`kinds.${term.kind}`)}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-sm tabular-nums text-fg-secondary">
                    {naming === 0
                      ? tn("rowDone")
                      : kept[term.term]
                        ? tn("rowKept", { count: naming })
                        : ts("row", { count: naming })}
                    <ChevronRight className="size-4 text-fg-tertiary" aria-hidden="true" />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <button type="button" className={quiet} onClick={() => setView({ at: "walk" })}>
          {tn("walk")}
        </button>
        {saveBar}
      </section>
    );

  if (view.at === "name") {
    const term = props.terms.find((row) => row.term === view.term);
    if (!term) return null;
    const naming = reading.naming.get(term.term) ?? 0;
    const there = questions.flatMap((q) => q.names).find((n) => n.term === term.term)?.targetCalls;
    // The provisions that carried the name when the page was read and have a change waiting.
    const changed = questions
      .map((q, index) => ({ q, index }))
      .filter(({ q }) => q.names.some((n) => n.term === term.term))
      .filter(({ q }) => decisions[q.path] && decisions[q.path]?.op !== "keep");
    const back = () => setView({ at: "name", term: term.term, doing: "choose" });
    return (
      <section aria-labelledby="open-questions" className="space-y-5">
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-1 text-sm text-fg-secondary"
          onClick={() => setView({ at: "names" })}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          {tn("back")}
        </button>
        <div key={`${term.term}-${view.doing}`} className="settle space-y-5">
          <div className="space-y-2">
            <p className="kicker">{ts(`kinds.${term.kind}`)}</p>
            <h2 id="open-questions" className="headline text-3xl">
              {term.name}
            </h2>
            <p className="text-fg-secondary">
              {!there
                ? tn("hasNone", { place: props.place })
                : there.lang === props.lang
                  ? tn("has", { place: props.place, there: there.text })
                  : tn("hasLang", {
                      place: props.place,
                      there: there.text,
                      language: language(there.lang),
                    })}{" "}
              {tn("names", { count: naming })}
            </p>
          </div>

          {view.doing === "replace" ? (
            <div className="space-y-4">
              <label htmlFor="adopt-words" className="block text-sm font-medium text-fg-secondary">
                {tn("withLabel")}
              </label>
              <input
                id="adopt-words"
                className="field"
                value={words}
                onChange={(e) => setWords(e.target.value)}
                autoComplete="off"
                lang={props.lang}
              />
              <p className="text-fg-primary">{tn("willChange", { count: naming })}</p>
              <p className="text-sm text-fg-tertiary">{tn("wordsOnly")}</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  className={choice}
                  disabled={words.trim() === ""}
                  onClick={() => replaceEverywhere(term.term)}
                >
                  {tn("apply")}
                </button>
                <button type="button" className={choice} onClick={back}>
                  {t("back")}
                </button>
              </div>
            </div>
          ) : view.doing === "remove" ? (
            <div className="space-y-4">
              <p className="text-fg-primary">{tn("willRemove", { count: naming })}</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  className={choice}
                  onClick={() => removeEverywhere(term.term)}
                >
                  {tn("applyRemove")}
                </button>
                <button type="button" className={choice} onClick={back}>
                  {t("back")}
                </button>
              </div>
            </div>
          ) : kept[term.term] && naming > 0 ? (
            <div className="flex items-center justify-between gap-4 border-t border-subtle pt-3">
              <p className="font-medium text-fg-primary">{tn("keptNote")}</p>
              <button type="button" className={quiet} onClick={() => keep(term.term, false)}>
                {t("undo")}
              </button>
            </div>
          ) : naming > 0 ? (
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                className={choice}
                onClick={() => setView({ at: "name", term: term.term, doing: "replace" })}
              >
                {tn("replaceAll")}
              </button>
              <button
                type="button"
                className={choice}
                onClick={() => setView({ at: "name", term: term.term, doing: "remove" })}
              >
                {tn("removeAll")}
              </button>
              <button
                type="button"
                className={choice}
                onClick={() => {
                  keep(term.term, true);
                  setView({ at: "names" });
                }}
              >
                {t("keep")}
              </button>
            </div>
          ) : null}
        </div>

        {changed.length > 0 && view.doing === "choose" && (
          <div className="space-y-4">
            <p className="font-medium text-fg-primary">
              {tn("changed", { count: changed.length })}
            </p>
            <ul className="space-y-4">
              {changed.slice(0, REVIEW_SHOWN).map(({ q, index }) => changedRow(q, index))}
            </ul>
            {changed.length > REVIEW_SHOWN && (
              <details>
                <summary className="min-h-11 cursor-pointer py-3 font-medium text-fg-primary underline">
                  {tn("showAll", { count: changed.length })}
                </summary>
                <ul className="space-y-4">
                  {changed.slice(REVIEW_SHOWN).map(({ q, index }) => changedRow(q, index))}
                </ul>
              </details>
            )}
          </div>
        )}
        {saveBar}
      </section>
    );
  }

  const question = questions[Math.min(at, questions.length - 1)];
  if (!question) return null;
  const decision = decisions[question.path];
  const unmatched = question.names.filter((n) => !n.targetCalls).map((n) => n.name);
  const through = questions.every((q) => decisions[q.path]);

  return (
    <section aria-labelledby="open-questions" className="space-y-5">
      <button
        type="button"
        className="inline-flex min-h-11 items-center gap-1 text-sm text-fg-secondary"
        onClick={() => {
          setEditing(null);
          setView({ at: "names" });
        }}
      >
        <ChevronLeft className="size-4" aria-hidden="true" />
        {tn("back")}
      </button>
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
            {decision.op === "replace" && decision.check && decision.check.length > 0 && (
              <p className="border-l-2 border-strong pl-3 text-sm text-fg-primary">
                {tn("check", { found: list.format(decision.check) })}
              </p>
            )}
            <div className="flex items-center justify-between gap-4 border-t border-subtle pt-3">
              <p className="font-medium text-fg-primary">{t(`decided.${decision.op}`)}</p>
              <div className="flex items-center gap-6">
                {decision.op === "replace" && (
                  <button
                    type="button"
                    className={quiet}
                    onClick={() => setEditing({ text: decision.text, suggested: false, still: [] })}
                  >
                    {tn("edit")}
                  </button>
                )}
                <button type="button" onClick={() => undo(question.path)} className={quiet}>
                  {t("undo")}
                </button>
              </div>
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
      {pending.some(([, d]) => d.op !== "keep") && (
        <p className="text-sm text-fg-tertiary">{t("keptNote")}</p>
      )}
      {saveBar}
    </section>
  );
}
