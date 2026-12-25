"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Permit, Verdict } from "@/lib/config/services/zurich/processes";
import OfficeLetter from "./office-letter";

export interface PermitAnswer {
  permit: Permit;
  name: string;
  verdict: Verdict;
  text: string;
  law: { label: string; href: string | null }[];
  links: { label: string; url: string }[];
  instead: { id: string; title: string }[];
  letter?: { recipient: readonly string[]; email: string; subject: string; text: string };
}

/**
 * "May I?", answered for the reader's own permit before anything else. The
 * choice stays in the page: what permit someone has is nobody's business.
 */
export default function PermitCheck({ answers }: { answers: readonly PermitAnswer[] }) {
  const t = useTranslations("Government.permit");
  const [chosen, setChosen] = useState<Permit | "swiss" | null>(null);
  const answer = answers.find((a) => a.permit === chosen);
  const link = "inline-flex min-h-11 items-center underline underline-offset-4";
  const options = [
    { id: "swiss" as const, name: t("swiss") },
    ...answers.map((a) => ({ id: a.permit, name: a.name })),
  ];
  return (
    <section className="space-y-4" aria-labelledby="do-permit" data-permit-check>
      <h2 id="do-permit" className="headline text-2xl text-fg-primary">
        {t("title")}
      </h2>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-2 text-sm text-fg-secondary">{t("ask")}</legend>
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={chosen === o.id}
            onClick={() => setChosen(o.id)}
            className={`${chosen === o.id ? "btn-primary" : "btn-secondary"} min-h-11`}
          >
            {o.name}
          </button>
        ))}
      </fieldset>
      <div aria-live="polite">
        {chosen === "swiss" && <p className="text-fg-primary">{t("swissAnswer")}</p>}
        {answer && (
          <div
            className="space-y-3 rounded-surface border border-default bg-surface-base p-5 sm:p-6"
            data-verdict={answer.verdict}
          >
            <p className="text-lg font-semibold text-fg-primary">
              {t(`verdict.${answer.verdict}`)}
            </p>
            <p className="text-fg-secondary">{answer.text}</p>
            {(answer.links.length > 0 || answer.instead.length > 0) && (
              <p className="flex flex-wrap gap-x-5">
                {answer.instead.map((p) => (
                  <Link
                    key={p.id}
                    href={`/government/zurich/do/${p.id}`}
                    className={`${link} font-semibold`}
                  >
                    {p.title}
                  </Link>
                ))}
                {answer.links.map((l) => (
                  <a
                    key={l.url}
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={link}
                  >
                    {l.label} ↗
                  </a>
                ))}
              </p>
            )}
            {answer.law.length > 0 && (
              <p className="flex flex-wrap gap-x-5 text-sm text-fg-secondary">
                {answer.law.map((l) =>
                  l.href ? (
                    <a key={l.label} href={l.href} className={link}>
                      {l.label}
                    </a>
                  ) : (
                    <span key={l.label} className="inline-flex min-h-11 items-center">
                      {l.label}
                    </span>
                  ),
                )}
              </p>
            )}
            {answer.letter && (
              <div className="space-y-3 border-t border-subtle pt-4">
                <h3 className="font-semibold text-fg-primary">{t("letter")}</h3>
                <OfficeLetter
                  key={answer.permit}
                  recipient={[...answer.letter.recipient]}
                  email={answer.letter.email}
                  about={answer.letter.subject}
                  message={answer.letter.text}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
