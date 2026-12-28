"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";

/** One of a few things to pick: the whole row is the button, and every row is alike. */
export function Pick({
  label,
  gist,
  on,
  onPick,
}: {
  label: string;
  gist?: string;
  on: boolean;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onPick}
      className={`flex min-h-14 w-full items-center justify-between gap-3 rounded-surface border px-4 py-3 text-left transition-colors ${
        on
          ? "border-accent bg-surface-raised"
          : "border-default bg-surface-base hover:bg-surface-raised"
      }`}
    >
      <span className="min-w-0">
        <span className="block font-semibold text-fg-primary">{label}</span>
        {gist && <span className="block text-sm text-fg-secondary">{gist}</span>}
      </span>
      <span aria-hidden className={on ? "text-fg-primary" : "text-fg-tertiary"}>
        {on ? "✓" : "›"}
      </span>
    </button>
  );
}

/**
 * One short thing to answer, and nothing else to look at: how far it is, the
 * question, its answers, and the way back. What is unsure is passed over, never
 * a wall. The next one appears without a page load, and is read out.
 */
export default function OneAtATime({
  id,
  at,
  of,
  title,
  hint,
  onBack,
  children,
}: {
  /** What is asked now: a change moves a screen reader to the new question. */
  id: string;
  at: number;
  of: number;
  title: string;
  hint?: string;
  onBack?: () => void;
  children: React.ReactNode;
}) {
  const t = useTranslations("Government.plan");
  const heading = useRef<HTMLHeadingElement>(null);
  const shown = useRef(id);
  useEffect(() => {
    if (shown.current === id) return;
    shown.current = id;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "center" });
  }, [id]);
  return (
    <section className="space-y-5" aria-labelledby="ask-title" data-ask={id}>
      <div className="space-y-2">
        <div className="flex min-h-11 items-center justify-between gap-4 text-sm text-fg-secondary">
          <span>{t("place", { at, of })}</span>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-11 items-center underline underline-offset-4"
            >
              {t("back")}
            </button>
          )}
        </div>
        <div aria-hidden className="flex gap-1">
          {Array.from({ length: of }, (_, i) => (
            <span
              key={i}
              className={`h-1 flex-1 rounded-control ${i < at ? "bg-accent" : "bg-surface-raised"}`}
            />
          ))}
        </div>
      </div>
      <div className="space-y-1">
        <h2
          id="ask-title"
          ref={heading}
          tabIndex={-1}
          className="headline text-2xl text-fg-primary focus:outline-none"
        >
          {title}
        </h2>
        {hint && <p className="text-fg-secondary">{hint}</p>}
      </div>
      {children}
    </section>
  );
}
