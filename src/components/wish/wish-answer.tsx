"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { readEventStream } from "@bitbaum/ai-kit/sse";
import { useSolonModel } from "@/components/chat/use-solon-model";
import { Link } from "@/i18n/navigation";
import type { Elsewhere, Sourced, WishEvent, WishRule } from "@/lib/law/wish/wish";
import { byIdentifierHref } from "@/lib/places/place-href";

/** The nearest official way in, per authority, chosen on the server from the routes on record. */
export interface FirstWay {
  name: string;
  open: string | null;
  outcome: string;
  source: string;
  url: string;
  online: { name: string; url: string } | null;
}

interface Answer {
  steps: string[];
  who: Extract<WishEvent, { type: "who" }> | null;
  law: { rules: WishRule[]; found: Sourced[] } | null;
  places: Elsewhere[] | null;
  /** The places have been held against a source. */
  checked: boolean;
  state: "running" | "done" | "failed" | "limited";
}
const EMPTY: Answer = {
  steps: [],
  who: null,
  law: null,
  places: null,
  checked: false,
  state: "running",
};

const onHash = (listener: () => void) => {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
};
const wordsInHash = () => {
  try {
    return decodeURIComponent(window.location.hash.slice(1)).trim();
  } catch {
    return "";
  }
};
/** The wish the address carries after its `#`; empty on the server and before the first paint. */
export const useWish = () => useSyncExternalStore(onHash, wordsInHash, () => "");

const card = "space-y-5 rounded-surface border border-default bg-surface-base p-5 sm:p-7";
const small = "text-xs uppercase tracking-wider text-fg-tertiary";

function Source({ of, open = false }: { of: Sourced; open?: boolean }) {
  const t = useTranslations("Wish");
  return (
    <details className="text-sm" open={open}>
      <summary className="flex min-h-11 cursor-pointer items-center text-fg-secondary underline">
        {t("source", { site: of.site })}
      </summary>
      <blockquote className="border-l-2 border-default pl-3 text-fg-secondary [overflow-wrap:anywhere]">
        {of.quote}
      </blockquote>
      <p className="mt-2 flex flex-wrap gap-x-5">
        <a href={of.url} rel="noopener" className="inline-flex min-h-11 items-center underline">
          {t("read")} ↗
        </a>
      </p>
    </details>
  );
}

/** One wish, three choices: change it here, go where it is already so, or build it with others. */
export default function WishAnswer({
  place,
  wish,
  ways,
  risky,
  children,
}: {
  place: { path: string; name: string };
  wish: string;
  ways: Record<string, FirstWay>;
  risky: boolean;
  /** Shown under the first way: the place's caution and every other way. */
  children?: ReactNode;
}) {
  const t = useTranslations("Wish");
  const locale = useLocale();
  const { fields } = useSolonModel();
  const [answer, setAnswer] = useState(EMPTY);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const change = (next: (a: Answer) => Answer) => {
      if (!controller.signal.aborted) setAnswer(next);
    };
    const run = async () => {
      const response = await fetch("/api/law/wish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wish, place: place.path, locale, ...fields() }),
        signal: controller.signal,
      });
      if (!response.ok || !response.body)
        return change((a) => ({ ...a, state: response.status === 429 ? "limited" : "failed" }));
      await readEventStream<WishEvent>(response.body, (event) =>
        change((a) => {
          if (event.type === "step") return { ...a, steps: [...a.steps, event.step] };
          if (event.type === "who") return { ...a, who: event };
          if (event.type === "rules") return { ...a, law: event };
          if (event.type === "elsewhere")
            return { ...a, places: event.places, checked: event.checked };
          return { ...a, state: event.type === "done" ? "done" : "failed" };
        }),
      );
      // A stream that closed without saying it was done did not finish.
      change((a) => (a.state === "running" ? { ...a, state: "failed" } : a));
    };
    run().catch(() => change((a) => ({ ...a, state: "failed" })));
    return () => controller.abort();
    // `fields` reads the chosen model when it is called; a new choice asks nothing by itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wish, place.path, locale, tries]);

  const { who, law, places, checked, state } = answer;
  const over = state !== "running";
  const way = who ? ways[who.decides] : undefined;
  const first = law?.rules[0];
  const waiting = (text: string) => (
    <p role="status" className="animate-pulse text-fg-secondary motion-reduce:animate-none">
      {text}
    </p>
  );

  return (
    <div className="space-y-6" aria-live="polite" aria-busy={!over}>
      {over && state !== "done" && (
        <div className={card}>
          <p>{t(state === "limited" ? "limited" : "failed")}</p>
          {state === "failed" && (
            <button
              type="button"
              className="btn-secondary min-h-11"
              onClick={() => {
                setAnswer(EMPTY);
                setTries((n) => n + 1);
              }}
            >
              {t("again")}
            </button>
          )}
        </div>
      )}

      <section className={card} aria-labelledby="wish-change">
        <h2 id="wish-change" className="headline text-2xl text-fg-primary">
          {t("change.title")}
        </h2>
        {!who && !over && waiting(t("steps.who", { place: place.name }))}
        {who && (
          <div className="space-y-2">
            <p className="text-lg font-semibold text-fg-primary">
              {t("change.decides", { name: who.name })}
            </p>
            <p className="text-fg-secondary">{who.why}</p>
          </div>
        )}
        {who && !law && !over && waiting(t("steps.law", { name: who.name }))}
        {law && law.rules.length > 0 && (
          <div className="space-y-3">
            <h3 className={small}>{t("change.rule")}</h3>
            <ul className="space-y-4">
              {law.rules.map((rule) => (
                <li key={`${rule.actId}#${rule.path}`} className="space-y-1">
                  <Link
                    href={`/law/${rule.actId}?at=${encodeURIComponent(rule.path)}`}
                    className="font-medium text-fg-primary underline underline-offset-4 [overflow-wrap:anywhere]"
                  >
                    {rule.title}
                    {rule.heading ? ` · ${rule.heading}` : ""}
                  </Link>
                  <p className="line-clamp-6 text-sm text-fg-secondary [overflow-wrap:anywhere]">
                    {rule.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
        {law && law.found.length > 0 && (
          <ul className="space-y-3">
            {law.found.map((f) => (
              <li key={f.quote}>
                <Source of={f} open />
              </li>
            ))}
          </ul>
        )}
        {law && law.rules.length + law.found.length === 0 && (
          <p className="text-fg-secondary">{t("change.noRule")}</p>
        )}
        {first && (
          <Link
            href={`/law/${first.actId}/amend?at=${encodeURIComponent(first.path)}`}
            className="btn-primary"
          >
            {t("change.write")}
          </Link>
        )}
        {way && (
          <div className="space-y-2 border-t border-subtle pt-5">
            <h3 className={small}>{t("change.way")}</h3>
            <p className="font-medium text-fg-primary">{way.name}</p>
            {way.open && <p className="text-sm text-fg-primary">{way.open}</p>}
            <p className="text-sm text-fg-secondary">{way.outcome}</p>
            <p className="flex flex-wrap gap-x-5 text-sm">
              {way.online && (
                <a
                  href={way.online.url}
                  rel="noopener"
                  className="inline-flex min-h-11 items-center underline"
                >
                  {way.online.name} ↗
                </a>
              )}
              <a
                href={way.url}
                rel="noopener"
                className="inline-flex min-h-11 items-center text-fg-secondary underline"
              >
                {way.source} ↗
              </a>
            </p>
          </div>
        )}
        {children}
      </section>

      <section className={card} aria-labelledby="wish-move">
        <h2 id="wish-move" className="headline text-2xl text-fg-primary">
          {t("move.title")}
        </h2>
        {!places && !over && waiting(t("steps.world"))}
        {places?.length === 0 && <p className="text-fg-secondary">{t("move.none")}</p>}
        {!places && over && <p className="text-fg-secondary">{t("move.none")}</p>}
        {places && places.length > 0 && (
          <>
            <ul className="divide-y divide-subtle border-y border-subtle">
              {places.map((p) => (
                <li key={p.name} className="py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-5">
                    <h3 className="font-semibold text-fg-primary">{p.name}</h3>
                    <span className="text-sm text-fg-secondary">{t(`move.${p.status}`)}</span>
                  </div>
                  <p className="mt-1 text-fg-secondary">{p.says}</p>
                  {p.source ? (
                    <Source of={p.source} />
                  ) : (
                    <p className="mt-2 text-sm text-fg-tertiary">
                      {t(checked ? "move.unproven" : "move.checking")}
                    </p>
                  )}
                  <Link
                    href={byIdentifierHref("iso_3166_1", p.country)}
                    className="inline-flex min-h-11 items-center text-sm underline"
                  >
                    {t("move.place")}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="text-sm text-fg-tertiary">{t("move.check")}</p>
          </>
        )}
      </section>

      <section className={card} aria-labelledby="wish-build">
        <h2 id="wish-build" className="headline text-2xl text-fg-primary">
          {t("build.title")}
        </h2>
        <p className="text-fg-secondary">{t("build.body")}</p>
        {risky && <p className="text-fg-primary">{t("build.careful")}</p>}
        <div className="flex flex-wrap gap-3">
          <Link
            href={{ pathname: "/orgs/new", query: { place: place.path } }}
            className="btn-secondary min-h-11"
          >
            {t("build.start")}
          </Link>
          <Link href="/orgs" className="btn-secondary min-h-11">
            {t("build.find")}
          </Link>
          <Link href="/places/proposed" className="btn-secondary min-h-11">
            {t("build.planned")}
          </Link>
        </div>
      </section>
      <p className="text-xs text-fg-tertiary">{t("ai")}</p>
    </div>
  );
}
