/** The steps of one case of a move: one box each, with who, fee, deadline and the official page. */
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import type { MoveCase } from "@/lib/config/services/move";
import { textIn, type TaskText } from "@/lib/config/services/types";

/** A deadline or a trap: framed so it cannot be read past. */
export function Alert({ text }: { text: string }) {
  return (
    <p
      role="note"
      className="rounded-surface border-2 border-strong bg-surface-raised p-4 text-base font-semibold text-fg-primary"
      data-move-alert
    >
      <span aria-hidden>⚠ </span>
      <span lang="en">{text}</span>
    </p>
  );
}

export default async function MoveSteps({ found, locale }: { found: MoveCase; locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "Government.move" });
  const say = (text: TaskText) => textIn(text, locale);
  return (
    <ol className="space-y-4">
      {found.steps.map((step, i) => (
        <li
          key={say(step.title)}
          className="space-y-3 rounded-surface border border-default bg-surface-base p-4 sm:p-5"
        >
          <h3 className="text-lg font-semibold text-fg-primary">
            {i + 1}. <span lang="en">{say(step.title)}</span>
          </h3>
          {step.alert && <Alert text={say(step.alert)} />}
          {step.does && (
            <p lang="en" className="text-fg-primary">
              {say(step.does)}
            </p>
          )}
          <dl className="space-y-2">
            {(["who", "fee", "deadline"] as const).map((term) => (
              <div key={term}>
                <dt className="text-sm text-fg-tertiary">{t(term)}</dt>
                <dd lang="en" className="text-fg-primary">
                  {say(step[term])}
                </dd>
              </div>
            ))}
          </dl>
          <p className="flex flex-wrap gap-x-5">
            {step.links.map((l) => (
              <a
                key={l.url}
                href={l.url}
                lang="en"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-sm underline underline-offset-4"
              >
                {say(l.label)} ↗
              </a>
            ))}
          </p>
        </li>
      ))}
    </ol>
  );
}
