import type { Locale } from "@/i18n/routing";
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ModelText } from "@/lib/config/law/models";
import { textIn } from "@/lib/config/services/types";
import type { AdoptionSummary } from "@/lib/law/adopt/store";
import { findChoices } from "@/lib/law/models/choices";
import AdoptionList from "./adoption-list";
import ChoiceText from "./choice-text";

/**
 * One model text: a template with its choices marked and its notes beside
 * each article, or the empty text a law written from nothing starts from
 * (design: docs/design/2026-12-reform-programme.md, "Templates are acts").
 * It says first that it is law nowhere, then who wrote it, who paid for it
 * and who has read it since.
 */
export default async function ModelTextPage({
  actId,
  text,
  adoptions,
  locale,
}: {
  actId: string;
  text: ModelText;
  /** The drafts made from it. */
  adoptions: readonly AdoptionSummary[];
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "Reform.template" });
  const adopt = await getTranslations({ locale, namespace: "Adopt" });
  const format = await getFormatter({ locale });
  const blank = text.provisions.length === 0;
  const choices = findChoices(
    text.provisions.map((p) => ({ id: p.path, heading: p.heading, text: p.text })),
  ).length;
  const language = new Intl.DisplayNames([locale], { type: "language" }).of(text.lang) ?? text.lang;
  return (
    <main className="section-shell py-section-tight max-md:pt-6">
      <div className="max-w-3xl space-y-10">
        <header className="space-y-5">
          <p className="kicker">{t(blank ? "blankKicker" : "kicker")}</p>
          <h1 className="headline text-4xl sm:text-5xl">{text.title}</h1>
          <p className="text-xl leading-snug text-fg-secondary">{textIn(text.summary, locale)}</p>
          <p className="border-l-2 border-strong pl-3 text-fg-primary">{t("notLaw")}</p>
        </header>

        <Link
          href={`/law/${actId}/adopt`}
          rel="nofollow"
          className="btn-primary min-h-12 w-full sm:w-auto"
        >
          {t(blank ? "useBlank" : "use")}
        </Link>

        {!blank && (
          <dl className="space-y-4 border-y border-subtle py-5" data-template-origin>
            {(["author", "funding", "review"] as const).map((key) => (
              <div key={key}>
                <dt className="text-sm text-fg-tertiary">{t(key)}</dt>
                <dd className="text-fg-primary">{textIn(text[key], locale)}</dd>
              </div>
            ))}
            <div>
              <dt className="text-sm text-fg-tertiary">{t("facts")}</dt>
              <dd className="text-fg-primary">
                {t("factsLine", {
                  provisions: text.provisions.length,
                  choices,
                  language,
                  date: format.dateTime(new Date(text.written), { dateStyle: "medium" }),
                  licence: text.licenceSpdx,
                })}
              </dd>
            </div>
          </dl>
        )}

        {!blank && (
          <section className="space-y-6" aria-labelledby="model-text">
            <h2 id="model-text" className="headline text-2xl sm:text-3xl">
              {t("textTitle")}
            </h2>
            <p className="text-sm text-fg-tertiary">{t("marksNote")}</p>
            {text.provisions.map((p) => (
              <article
                key={p.path}
                id={p.path}
                lang={text.lang}
                className="space-y-3 border-t border-subtle pt-5"
              >
                <h3 className="font-medium text-fg-primary">{p.heading}</h3>
                <ChoiceText text={p.text} className="leading-relaxed text-fg-secondary" />
                {p.commentary && (
                  <aside
                    className="space-y-3 border-l-2 border-subtle pl-4 text-sm"
                    data-commentary
                  >
                    <div>
                      <p className="font-medium text-fg-primary">{t("notePolicy")}</p>
                      <p className="text-fg-secondary">{p.commentary.policy}</p>
                    </div>
                    <div>
                      <p className="font-medium text-fg-primary">{t("noteEnactment")}</p>
                      <p className="text-fg-secondary">{p.commentary.enactment}</p>
                    </div>
                  </aside>
                )}
              </article>
            ))}
          </section>
        )}

        {adoptions.length > 0 && (
          <section className="space-y-4 border-t border-default pt-8" aria-labelledby="as-model">
            <h2 id="as-model" className="headline text-2xl sm:text-3xl">
              {t("used")}
            </h2>
            <AdoptionList adoptions={adoptions} by="model" />
            <p className="text-sm text-fg-tertiary">{adopt("list.hereNote")}</p>
          </section>
        )}
      </div>
    </main>
  );
}
