import type { Locale } from "@/i18n/routing";
import { getFormatter, getTranslations } from "next-intl/server";
import { textIn } from "@/lib/config/services/types";
import type { ReadSource } from "@/lib/config/law/reform";
import type { CheckResult, Finding } from "@/lib/law/checks/checks";

/** Findings shown before the rest fold away, and words quoted before the rest are counted. */
const FINDINGS_SHOWN = 4;
const WORDS_SHOWN = 5;

/**
 * The checks of a draft or a programme as one list with one row anatomy: what
 * was checked, and one of three words (passed, open, not checked). A row
 * opens to what the check found, the source it read and what it cannot say.
 * The outcome is told by its word, never by colour.
 */
export default async function CheckList({
  results,
  titles,
  place,
  locale,
}: {
  results: readonly CheckResult[];
  /** The drafts' titles by id, so a finding names its draft. */
  titles: ReadonlyMap<string, string>;
  place: string;
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "Reform.checks" });
  const format = await getFormatter({ locale });
  const list = new Intl.ListFormat(locale, { type: "conjunction" });
  const day = (iso: string) => format.dateTime(new Date(iso), { dateStyle: "medium" });
  const draft = (id: string) => titles.get(id) ?? "";

  const sources = (rows: readonly ReadSource[]) => (
    <ul className="space-y-1 text-xs text-fg-tertiary">
      {rows.map((source) => (
        <li key={source.url}>
          <a href={source.url} rel="noopener noreferrer" className="underline">
            {source.title}
          </a>{" "}
          {t("readOn", { date: day(source.readOn) })}
        </li>
      ))}
    </ul>
  );

  /** The words that showed a demand: the first few, and how many more there are. */
  const asks = (words: readonly string[]) => {
    const shown = list.format(words.slice(0, WORDS_SHOWN).map((w) => `«${w}»`));
    return words.length > WORDS_SHOWN
      ? t("capacity.asksMore", { words: shown, more: words.length - WORDS_SHOWN })
      : t("capacity.asks", { words: shown });
  };

  const finding = (f: Finding, i: number) => {
    switch (f.kind) {
      case "target":
        return (
          <li key={i}>
            {t(`references.target.${f.problem}`, { draft: draft(f.draft), where: f.where })}
          </li>
        );
      case "reference":
        return (
          <li key={i}>
            {t(`references.reference.${f.problem}`, {
              draft: draft(f.draft),
              heading: f.heading,
              reference: f.reference,
            })}
          </li>
        );
      case "body_foreign":
        return (
          <li key={i}>
            {t("bodies.foreign", { draft: draft(f.draft), name: f.name, provisions: f.provisions })}
          </li>
        );
      case "body_none":
        return <li key={i}>{t("bodies.none", { draft: draft(f.draft), place })}</li>;
      case "content":
        return (
          <li key={i} className="space-y-2">
            <p>{textIn(f.text, locale)}</p>
            {sources(f.sources)}
          </li>
        );
      case "figure":
        return (
          <li key={i} className="space-y-1">
            <p className="font-medium text-fg-primary">{textIn(f.label, locale)}</p>
            <p>{asks(f.words)}</p>
            <p>
              {t("capacity.figure", {
                place,
                name: f.figure.name,
                value: format.number(f.figure.value),
                year: f.figure.year,
              })}
            </p>
            <p className="text-xs text-fg-tertiary">
              {f.figure.page ? (
                <a href={f.figure.page} rel="noopener noreferrer" className="underline">
                  {f.figure.publisher}
                </a>
              ) : (
                f.figure.publisher
              )}
            </p>
          </li>
        );
      case "no_figure":
        return (
          <li key={i} className="space-y-1">
            <p className="font-medium text-fg-primary">{textIn(f.label, locale)}</p>
            <p>{asks(f.words)}</p>
            <p>{t("capacity.noFigure", { place })}</p>
          </li>
        );
    }
  };

  /** One sentence that says what the check did, for the outcome it has. */
  const said = (r: CheckResult): string => {
    if (r.why === "no_drafts") return t("noDrafts");
    switch (r.key) {
      case "references":
        return t(`references.${r.outcome === "passed" ? "passed" : "open"}`, {
          targets: r.looked.targets ?? 0,
          references: r.looked.references ?? 0,
        });
      case "bodies":
        return r.outcome === "not_checked"
          ? t("bodies.notChecked", { place })
          : t(`bodies.${r.outcome}`, {
              place,
              checked: r.looked.checked ?? 0,
              drafts: r.looked.drafts ?? 0,
            });
      case "outside":
        return t(`outside.${r.outcome}`, { place });
      case "capacity":
        return t(`capacity.${r.outcome}`, { place });
      case "standing":
        return t(`standing.${r.outcome === "open" ? "open" : "notChecked"}`, { place });
    }
  };

  return (
    <ul className="divide-y divide-subtle border-y border-subtle" data-checks>
      {results.map((r) => (
        <li key={r.key}>
          <details className="group" data-check={r.key} data-outcome={r.outcome}>
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0 font-medium text-fg-primary">{t(`name.${r.key}`)}</span>
              <span
                className={`shrink-0 text-sm ${r.outcome === "open" ? "font-semibold text-fg-primary underline decoration-2 underline-offset-4" : r.outcome === "passed" ? "text-fg-secondary" : "text-fg-tertiary"}`}
              >
                {t(`outcome.${r.outcome}`)}
              </span>
            </summary>
            <div className="space-y-4 pb-5 text-sm text-fg-secondary">
              <p className="text-base text-fg-primary">{said(r)}</p>
              {r.findings.length > 0 && (
                <ul className="space-y-4">{r.findings.slice(0, FINDINGS_SHOWN).map(finding)}</ul>
              )}
              {r.findings.length > FINDINGS_SHOWN && (
                <details>
                  <summary className="min-h-11 cursor-pointer py-3 font-medium text-fg-primary underline">
                    {t("more", { count: r.findings.length })}
                  </summary>
                  <ul className="space-y-4">
                    {r.findings.slice(FINDINGS_SHOWN).map((f, i) => finding(f, FINDINGS_SHOWN + i))}
                  </ul>
                </details>
              )}
              {r.key === "references" && (r.looked.unnumbered ?? 0) > 0 && (
                <p>{t("references.unnumbered", { count: r.looked.unnumbered ?? 0 })}</p>
              )}
              {r.source && (
                <p className="text-xs text-fg-tertiary">
                  {t.rich("namesFrom", {
                    link: (text) => (
                      <a href={r.source!.url} rel="noopener noreferrer" className="underline">
                        {text}
                      </a>
                    ),
                    title: r.source.title,
                  })}
                </p>
              )}
              <p className="text-xs text-fg-tertiary">{t(`limit.${r.key}`)}</p>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
