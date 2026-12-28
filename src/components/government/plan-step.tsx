"use client";

import { useTranslations } from "next-intl";
import Disclosure from "@/components/ui/disclosure";
import { Link } from "@/i18n/navigation";
import { filled, type Planned } from "@/lib/government/plan";
import OfficeLetter from "./office-letter";

const NOBODY: readonly string[] = [];

/** What one step of a plan takes: what to do, where, what to have ready, the letter, and done. */
export default function PlanStep({
  item: { step, state },
  inLetters,
  onDone,
}: {
  item: Planned;
  inLetters: Readonly<Record<string, string | undefined>>;
  onDone: () => void;
}) {
  const t = useTranslations("Government.plan");
  const main = step.papers ?? step.href;
  return (
    <div className="space-y-4">
      {step.body && <p className="text-base text-fg-secondary">{step.body}</p>}
      {step.note && <p className="text-base text-fg-primary">{step.note}</p>}
      {step.bring.length > 0 && (
        <div className="space-y-1">
          <p className="font-semibold text-fg-primary">{t("bring")}</p>
          <ul className="list-disc space-y-1 pl-5 text-fg-primary">
            {step.bring.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      )}
      {step.letter && (
        <Disclosure title={t("letter")}>
          <OfficeLetter
            key={Object.values(inLetters).join("|")}
            recipient={step.letter.to ?? NOBODY}
            email={step.letter.email ?? null}
            about={filled(step.letter.subject, inLetters)}
            message={filled(step.letter.text, inLetters)}
            ready
          />
        </Disclosure>
      )}
      {step.links.length > 0 && (
        <ul className="flex flex-wrap gap-x-5 text-sm">
          {step.links.map((l) => (
            <li key={l.url + l.label}>
              <a
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center underline underline-offset-4"
              >
                {l.label} ↗
              </a>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-3">
        {main && (
          <Link href={main} className="btn-primary min-h-11">
            {t(step.papers ? "write" : "see")}
          </Link>
        )}
        <button
          type="button"
          onClick={onDone}
          className={`${main || state === "done" ? "btn-secondary" : "btn-primary"} min-h-11`}
          aria-label={t(state === "done" ? "undoneWith" : "doneWith", { step: step.title })}
        >
          {t(state === "done" ? "undone" : "done")}
        </button>
      </div>
    </div>
  );
}
