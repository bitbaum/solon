"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { readEventStream } from "@bitbaum/ai-kit/sse";
import { useSolonModel } from "@/components/chat/use-solon-model";
import { Link, useRouter } from "@/i18n/navigation";
import { redline } from "@/lib/law/amend/changes";
import type { SuggestEvent, Suggestion } from "@/lib/law/reform/suggest";
import type { SuggestedOutline } from "./adopt-start";
import type { DraftChange } from "./amend-form";
import { draftKeys, putDraft, useDraft } from "./draft-store";
import Redline from "./redline";

type Step = Extract<SuggestEvent, { type: "step" }>["step"];
type Read = Omit<Extract<SuggestEvent, { type: "read" }>, "type">;

/** What was last suggested for a place, held in this tab only: the server keeps none of it. */
interface Kept {
  aim: string;
  suggestions: Suggestion[];
  read: Read | null;
  dropped: number;
}

interface Running {
  step: Step | null;
  suggestions: Suggestion[] | null;
  read: Read | null;
}

interface AmendDraft {
  drafts: DraftChange[];
  title: string;
  rationale: string;
}

const squeeze = (text: string) => text.replace(/\s+/g, " ").trim();

/**
 * Suggested drafts for an aim (design: docs/design/2026-12-reform-programme.md,
 * "Suggestions from the aim"): one list, one anatomy for every suggestion: its
 * kind, its title, why, where that can be checked, and one action. Every
 * suggestion is marked as written by an AI model. Taking one opens the
 * ordinary page for that kind of draft with the suggestion filled in; nothing
 * is filed until the person files it there.
 */
export default function ReformSuggest({
  authority,
  place,
  aim,
  signedIn,
  signInHref,
  programme,
  start,
  otherWays,
  bare = false,
}: {
  authority: string;
  place: string;
  aim: string;
  signedIn: boolean;
  signInHref: string;
  /** The reader's own programme the draft goes into. */
  programme?: string;
  /** Starts the programme when there is none yet; its id, or null when it could not be started. */
  start?: () => Promise<string | null>;
  /** Where the four ways to a draft are, when a programme exists. */
  otherWays?: string;
  /** The page's own headline already says what this is. */
  bare?: boolean;
}) {
  const t = useTranslations("Reform.suggest");
  const tk = useTranslations("Reform.kind");
  const locale = useLocale();
  const router = useRouter();
  const { fields, chip } = useSolonModel();
  const said = squeeze(aim);
  const [kept, setKept, clearKept] = useDraft<Kept | null>(draftKeys.suggested(authority), null);
  const [running, setRunning] = useState<Running | null>(null);
  const [failed, setFailed] = useState<"failed" | "limited" | null>(null);
  const [taking, setTaking] = useState<string | null>(null);
  const work = useRef<AbortController | null>(null);
  useEffect(() => () => work.current?.abort(), []);

  // Suggestions answer one sentence: with another sentence in the box they are not shown.
  const shown = kept && kept.aim === said ? kept : null;
  const busy = running !== null;
  const list = running?.suggestions ?? shown?.suggestions ?? null;
  const read = running?.read ?? shown?.read ?? null;

  async function suggest() {
    work.current?.abort();
    const controller = new AbortController();
    work.current = controller;
    setFailed(null);
    clearKept();
    setRunning({ step: null, suggestions: null, read: null });
    let state: Running = { step: null, suggestions: null, read: null };
    let done: number | null = null;
    const change = (next: Running) => {
      state = next;
      if (!controller.signal.aborted) setRunning(next);
    };
    try {
      const response = await fetch("/api/law/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aim: said, authority, locale, ...fields() }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body) throw new Error(String(response.status));
      await readEventStream<SuggestEvent>(response.body, (event) => {
        if (event.type === "step") change({ ...state, step: event.step });
        else if (event.type === "read") {
          const { type: _type, ...counts } = event;
          change({ ...state, read: counts });
        } else if (event.type === "suggestions")
          change({ ...state, suggestions: event.suggestions });
        else if (event.type === "wording")
          change({
            ...state,
            suggestions: (state.suggestions ?? []).map((s) =>
              s.kind === "change" && s.id === event.id
                ? { ...s, text: event.text, writing: false }
                : s,
            ),
          });
        else if (event.type === "done") done = event.dropped;
        else throw new Error("failed");
      });
      // A stream that closed without saying it was done did not finish.
      if (done === null) throw new Error("unfinished");
      if (controller.signal.aborted) return;
      const dropped: number = done;
      setKept(() => ({
        aim: said,
        suggestions: (state.suggestions ?? []).map((s) =>
          s.kind === "change" ? { ...s, writing: false } : s,
        ),
        read: state.read,
        dropped,
      }));
    } catch (error) {
      if (controller.signal.aborted) return;
      setFailed(error instanceof Error && error.message === "429" ? "limited" : "failed");
    } finally {
      if (!controller.signal.aborted) setRunning(null);
    }
  }

  /** Hands the suggestion to the ordinary page for its kind, in this tab, and opens that page. */
  async function take(s: Suggestion) {
    setTaking(s.id);
    const into = programme ?? (start ? await start() : null);
    if (start && !into) return setTaking(null);
    const carried = into ? `programme=${into}` : "";
    if (s.kind === "change") {
      const wording = s.text;
      if (wording !== null)
        putDraft<AmendDraft>(draftKeys.amend(s.actId), (prev) => ({
          title: prev?.title ?? "",
          rationale: prev?.rationale ?? "",
          drafts: [
            // What the person already wrote for other articles of the act stays.
            ...(prev?.drafts ?? []).filter((d) => d.path && d.path !== s.path),
            {
              key: `suggested-${s.path}`,
              op: "replace",
              path: s.path,
              base: { path: s.path, heading: s.heading, text: s.present },
              heading: s.heading,
              text: wording,
              suggested: wording,
            },
          ],
        }));
      const query = [`at=${encodeURIComponent(s.path)}`, carried].filter(Boolean).join("&");
      return router.push(`/law/${s.actId}/amend?${query}`);
    }
    if (s.kind === "new")
      putDraft<SuggestedOutline>(draftKeys.outline(s.actId, authority), () => ({
        title: s.title,
        articles: s.articles,
      }));
    router.push(`/law/${s.actId}/adopt?${[`for=${authority}`, carried].filter(Boolean).join("&")}`);
  }

  const steps: Record<Step, string> = useMemo(
    () => ({
      plan: t("steps.plan"),
      read: t("steps.read", { place }),
      choose: t("steps.choose"),
      write: t("steps.write"),
    }),
    [t, place],
  );
  const titleOf = (s: Suggestion) =>
    s.kind === "change"
      ? [s.actTitle, s.heading].filter(Boolean).join(" · ")
      : s.kind === "adapt"
        ? s.actTitle
        : s.title;
  const kindOf = (s: Suggestion) =>
    s.kind === "change"
      ? tk("change")
      : s.kind === "adapt"
        ? tk("adapted", { from: s.placeName })
        : tk(s.kind);
  const small = "text-xs uppercase tracking-wider text-fg-tertiary";
  const sourceLink = "inline-flex min-h-11 items-center underline [overflow-wrap:anywhere]";
  /** The other ways to a draft: said wherever the suggestions fall short. */
  const ways = (
    <p className="text-fg-secondary">
      {otherWays ? (
        <>
          {t("waysWith")}{" "}
          <Link href={otherWays} className="text-fg-primary underline">
            {t("waysLink")}
          </Link>
        </>
      ) : (
        t("waysWithout")
      )}
    </p>
  );

  return (
    <section className="space-y-6" aria-label={t("title")} data-suggest>
      <div className="space-y-3">
        {!bare && <h2 className="headline text-2xl sm:text-3xl">{t("title")}</h2>}
        <p className="text-fg-secondary">{t("lead", { place })}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void suggest()}
          disabled={busy || said.length < 3}
          className="btn-secondary min-h-12 w-full disabled:opacity-50 sm:w-auto"
        >
          {busy ? t("working") : list ? t("again") : t("button")}
        </button>
        {chip}
      </div>

      <div className="space-y-6" aria-live="polite" aria-busy={busy}>
        {busy && (
          <p
            role="status"
            className="animate-pulse text-fg-secondary [animation-duration:3s] motion-reduce:animate-none"
            data-working
          >
            {steps[running.step ?? "plan"]}
          </p>
        )}

        {failed && (
          <div className="space-y-3 border-l-2 border-default pl-4" role="alert" data-failed>
            <p className="text-fg-primary">{t(failed)}</p>
            {ways}
          </div>
        )}

        {read && read.here === 0 && (
          <p className="text-fg-primary" data-nothing-here>
            {t("nothingHere", { place })}
          </p>
        )}

        {list && list.length === 0 && !busy && (
          <div className="space-y-3" data-none>
            <p className="text-fg-primary">{t("none")}</p>
            {ways}
          </div>
        )}

        {list && list.length > 0 && (
          <>
            <p className="border-l-2 border-accent pl-4 text-sm text-fg-secondary" data-framing>
              {t("framing")}
            </p>
            <ul className="divide-y divide-subtle border-y border-subtle" data-suggestions>
              {list.map((s) => (
                <li key={s.id} className="space-y-3 py-5" data-kind={s.kind}>
                  <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span className="kicker">{kindOf(s)}</span>
                    <span className="text-xs text-fg-tertiary" data-ai-mark>
                      {t("mark")}
                    </span>
                  </p>
                  <h3 className="text-lg font-medium text-fg-primary [overflow-wrap:anywhere]">
                    {titleOf(s)}
                  </h3>
                  <p className="text-fg-secondary">{s.why}</p>

                  {s.kind === "change" && (
                    <div className="space-y-3">
                      <div>
                        <p className={small}>{t("present")}</p>
                        <p className="mt-1 line-clamp-6 whitespace-pre-line text-sm text-fg-secondary [overflow-wrap:anywhere]">
                          {s.present}
                        </p>
                      </div>
                      {s.text !== null ? (
                        <div>
                          <p className={small}>{t("wording")}</p>
                          <div className="mt-1 text-sm [overflow-wrap:anywhere]">
                            <Redline parts={redline(s.present, s.text)} />
                          </div>
                        </div>
                      ) : (
                        <p
                          className={`text-sm text-fg-tertiary ${
                            s.writing && busy
                              ? "animate-pulse [animation-duration:3s] motion-reduce:animate-none"
                              : ""
                          }`}
                        >
                          {t(s.writing && busy ? "steps.write" : "noWording")}
                        </p>
                      )}
                    </div>
                  )}
                  {s.kind === "adapt" && (
                    <blockquote className="line-clamp-6 border-l-2 border-default pl-3 text-sm text-fg-secondary [overflow-wrap:anywhere]">
                      {s.source.quote}
                    </blockquote>
                  )}
                  {s.kind === "template" && (
                    <p className="text-sm text-fg-secondary">
                      {s.summary} {s.author}
                    </p>
                  )}
                  {s.kind === "new" && (
                    <ol className="list-inside list-decimal text-sm text-fg-secondary">
                      {s.articles.map((heading) => (
                        <li key={heading}>{heading}</li>
                      ))}
                    </ol>
                  )}

                  <p className="flex flex-wrap items-center gap-x-5 text-sm text-fg-secondary">
                    {s.kind === "new" ? (
                      <span>{t("sourceNone")}</span>
                    ) : (
                      <>
                        <Link
                          href={
                            s.kind === "template"
                              ? `/law/${s.actId}`
                              : `/law/${s.actId}?at=${encodeURIComponent(s.source.path ?? "")}`
                          }
                          className={sourceLink}
                        >
                          {t("source", {
                            title:
                              s.kind === "template"
                                ? s.title
                                : [s.source.title, s.source.heading].filter(Boolean).join(", "),
                          })}
                        </Link>
                        {s.kind !== "template" && s.source.url && (
                          <a href={s.source.url} rel="noopener" className={sourceLink}>
                            {t("publisher")} ↗
                          </a>
                        )}
                      </>
                    )}
                  </p>

                  {signedIn ? (
                    <button
                      type="button"
                      onClick={() => void take(s)}
                      disabled={taking !== null || (s.kind === "change" && s.writing && busy)}
                      className="btn-secondary min-h-12 w-full disabled:opacity-50 sm:w-auto"
                    >
                      {taking === s.id ? t("opening") : t("use")}
                    </button>
                  ) : (
                    <a
                      href={signInHref}
                      rel="nofollow"
                      className="btn-secondary min-h-12 w-full sm:w-auto"
                    >
                      {t("signInToUse")}
                    </a>
                  )}
                </li>
              ))}
            </ul>
            <p className="text-sm text-fg-tertiary">
              {t(programme ? "useNoteProgramme" : start ? "useNoteStart" : "useNote")}
            </p>
            <p className="text-sm text-fg-tertiary">{t("kept")}</p>
          </>
        )}

        {!busy && shown && (shown.read?.shown ?? []).length > 0 && (
          <details data-shown>
            <summary className="min-h-11 cursor-pointer py-3 text-sm text-fg-secondary underline">
              {t("shownTitle", { count: (shown.read?.shown ?? []).length })}
            </summary>
            <p className="text-sm text-fg-tertiary">{t("shownLead")}</p>
            {(shown.read?.words ?? []).length > 0 && (
              <p className="mt-2 text-sm text-fg-tertiary" data-words>
                {t("shownWords", { words: (shown.read?.words ?? []).join(", ") })}
              </p>
            )}
            <ul className="mt-2 text-sm">
              {(shown.read?.shown ?? []).map((text) => (
                <li key={`${text.actId}#${text.heading}`}>
                  <Link href={`/law/${text.actId}`} className={sourceLink}>
                    {[text.place, text.title, text.heading].filter(Boolean).join(" · ")}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        )}

        {!busy && shown && shown.dropped > 0 && (
          <p className="text-sm text-fg-tertiary" data-dropped>
            {t("dropped", { count: shown.dropped })}
          </p>
        )}
      </div>
    </section>
  );
}
