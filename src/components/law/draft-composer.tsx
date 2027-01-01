"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { ModelCommentary } from "@/lib/config/law/models";
import { LIMITS, type Change } from "@/lib/law/amend/changes";
import { findChoices, marksIn, resolveChoice } from "@/lib/law/models/choices";
import { changesOf, readingOf, sameChanges, type Composed } from "@/lib/law/models/compose";
import ChoiceText from "./choice-text";
import { draftKeys, useDraft } from "./draft-store";
import { addToProgramme } from "./programme-client";

interface ComposerProps {
  adoptionId: string;
  /** The latest revision: what is written on, and what the next one follows. */
  revision: number;
  lang: string;
  title: string;
  rationale: string;
  /** The draft as the latest revision leaves it. */
  provisions: readonly Composed[];
  /** The changes the latest revision already makes: saving the same again is nothing to save. */
  saved: readonly Change[];
  /** The template's notes by provision, shown beside it and never part of the draft. */
  commentary: Readonly<Record<string, ModelCommentary>>;
  /** The author's own programmes that hold this draft: each takes the revision saved here. */
  programmes: readonly string[];
}

/**
 * Writing a draft made from a template or from nothing, for its author
 * (design: docs/design/2026-12-reform-programme.md, "Templates are acts").
 * First the choices the template leaves open, one at a time, each with the
 * template's note beside it; then the text itself, every article editable,
 * removable, with new ones added. Nothing is decided for the person. What is
 * written is held in this tab until it is saved as the draft's next revision.
 */
export default function DraftComposer(props: ComposerProps) {
  const t = useTranslations("Reform.compose");
  const router = useRouter();
  const [held, setHeld, clearHeld] = useDraft<Composed[] | null>(
    draftKeys.compose(props.adoptionId, props.revision),
    null,
  );
  const provisions = held ?? props.provisions;
  const update = (next: (list: readonly Composed[]) => Composed[]) =>
    setHeld((prev) => next(prev ?? props.provisions));
  const [skipped, setSkipped] = useState(0);
  const [own, setOwn] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const choices = useMemo(() => findChoices(readingOf(provisions)), [provisions]);
  const changes = useMemo(() => changesOf(provisions), [provisions]);
  const unsaved = !sameChanges(changes, props.saved);
  const choice = choices.length > 0 ? choices[skipped % choices.length] : undefined;
  const carrier = choice ? provisions.find((p) => p.key === choice.provision) : undefined;
  const note = carrier?.path ? props.commentary[carrier.path] : undefined;
  // Which of the provision's marks this one is: the one set apart in its text, and the one replaced.
  const nth =
    choice && carrier ? marksIn(carrier.text).findIndex((m) => m.start === choice.start) : -1;

  function decide(words: string) {
    if (!choice || !carrier) return;
    const sameLabelBefore = marksIn(carrier.text)
      .slice(0, nth)
      .filter((m) => m.label === choice.label).length;
    const text = resolveChoice(carrier.text, { label: choice.label, nth: sameLabelBefore }, words);
    if (text === null) return;
    update((list) => list.map((p) => (p.key === carrier.key ? { ...p, text } : p)));
    setOwn("");
  }

  const set = (key: string, patch: Partial<Composed>) =>
    update((list) => list.map((p) => (p.key === key ? { ...p, ...patch } : p)));

  function add() {
    const key = `new-${crypto.randomUUID()}`;
    const count = provisions.filter((p) => !p.removed).length;
    update((list) => [
      ...list,
      {
        key,
        path: null,
        heading: t("articleHeading", { number: count + 1 }),
        base: null,
        text: "",
      },
    ]);
    setEditing(key);
  }

  async function save() {
    setBusy(true);
    setError(null);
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
      setEditing(null);
      for (const programme of props.programmes) await addToProgramme(programme, props.adoptionId);
      router.refresh();
    } catch {
      setError(t("saveFailed", { reason: "network" }));
    } finally {
      setBusy(false);
    }
  }

  const quiet = "inline-flex min-h-11 items-center text-sm text-fg-secondary underline";
  const shown = provisions.filter((p) => !p.removed);

  return (
    <div className="space-y-8" data-composer>
      {choice && carrier && (
        <section className="space-y-5" aria-labelledby="compose-choices" data-choice>
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="compose-choices" className="headline text-2xl sm:text-3xl">
              {t("choicesTitle")}
            </h2>
            <span className="shrink-0 text-sm tabular-nums text-fg-tertiary">
              {t("left", { count: choices.length })}
            </span>
          </div>
          <div className="space-y-3">
            <p className="kicker">{carrier.heading}</p>
            <ChoiceText
              text={carrier.text}
              only={nth}
              className="text-lg leading-relaxed text-fg-secondary"
            />
          </div>
          <div className="space-y-3">
            <p className="font-medium text-fg-primary">{t("decide", { label: choice.label })}</p>
            {choice.options.length > 0 && (
              <ul className="space-y-2" data-options>
                {choice.options.map((option) => (
                  <li key={option}>
                    <button
                      type="button"
                      onClick={() => decide(option)}
                      className="btn-secondary min-h-12 w-full justify-start text-left text-base font-medium"
                    >
                      {option}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex gap-2">
              <label htmlFor="own-words" className="sr-only">
                {t("ownLabel")}
              </label>
              <input
                id="own-words"
                className="field min-w-0 flex-1"
                value={own}
                maxLength={300}
                onChange={(event) => setOwn(event.target.value)}
                placeholder={t(choice.options.length > 0 ? "ownOr" : "ownLabel")}
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => decide(own)}
                disabled={own.trim().length === 0}
                className="btn-secondary min-h-12 shrink-0 disabled:opacity-50"
              >
                {t("ownUse")}
              </button>
            </div>
            {choices.length > 1 && (
              <button type="button" className={quiet} onClick={() => setSkipped((n) => n + 1)}>
                {t("later")}
              </button>
            )}
          </div>
          {note && (
            <aside className="space-y-3 border-l-2 border-subtle pl-4 text-sm" data-commentary>
              <p className="text-fg-tertiary">{t("noteLabel")}</p>
              <div>
                <p className="font-medium text-fg-primary">{t("notePolicy")}</p>
                <p className="text-fg-secondary">{note.policy}</p>
              </div>
              <div>
                <p className="font-medium text-fg-primary">{t("noteEnactment")}</p>
                <p className="text-fg-secondary">{note.enactment}</p>
              </div>
            </aside>
          )}
        </section>
      )}

      <section
        className={`space-y-4 ${choice ? "border-t border-default pt-8" : ""}`}
        aria-labelledby="compose-text"
      >
        <h2 id="compose-text" className="headline text-2xl sm:text-3xl">
          {t("textTitle")}
        </h2>
        {shown.length === 0 && <p className="text-fg-secondary">{t("empty")}</p>}
        <ol className="divide-y divide-subtle border-y border-subtle empty:hidden" data-articles>
          {shown.map((p) => (
            <li key={p.key} className="space-y-2 py-4">
              {editing === p.key ? (
                <div className="space-y-3">
                  <div>
                    <label htmlFor={`h-${p.key}`} className="block text-sm text-fg-tertiary">
                      {t("headingLabel")}
                    </label>
                    <input
                      id={`h-${p.key}`}
                      className="field mt-1"
                      value={p.heading}
                      maxLength={LIMITS.heading}
                      disabled={p.path !== null}
                      onChange={(event) => set(p.key, { heading: event.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor={`t-${p.key}`} className="block text-sm text-fg-tertiary">
                      {t("textLabel")}
                    </label>
                    <textarea
                      id={`t-${p.key}`}
                      rows={6}
                      className="field mt-1 py-3 leading-relaxed"
                      value={p.text}
                      maxLength={LIMITS.text}
                      onChange={(event) => set(p.key, { text: event.target.value })}
                    />
                  </div>
                  <div className="flex items-center gap-6">
                    <button type="button" className={quiet} onClick={() => setEditing(null)}>
                      {t("done")}
                    </button>
                    <button
                      type="button"
                      className={quiet}
                      onClick={() => {
                        set(p.key, { removed: true });
                        setEditing(null);
                      }}
                    >
                      {t("remove")}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h3 className="font-medium text-fg-primary">{p.heading}</h3>
                  {p.text ? (
                    <ChoiceText text={p.text} className="leading-relaxed text-fg-secondary" />
                  ) : (
                    <p className="text-fg-tertiary">{t("noWords")}</p>
                  )}
                  <button type="button" className={quiet} onClick={() => setEditing(p.key)}>
                    {t("edit")}
                  </button>
                </>
              )}
            </li>
          ))}
        </ol>
        <button type="button" onClick={add} className="btn-secondary min-h-12 w-full sm:w-auto">
          {t("add")}
        </button>
      </section>

      <div className="space-y-3 border-t border-default pt-6">
        <p className="text-sm text-fg-secondary" role="status">
          {unsaved ? t("unsaved") : t("savedAll")}
          {choices.length > 0 && <> {t("openNote", { count: choices.length })}</>}
        </p>
        <button
          type="button"
          onClick={() => void save()}
          disabled={busy || !unsaved}
          className="btn-primary min-h-12 w-full disabled:opacity-50 sm:w-auto"
        >
          {busy ? t("saving") : t("save", { revision: props.revision + 1 })}
        </button>
        {error && (
          <p role="alert" className="text-sm text-fg-primary">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
