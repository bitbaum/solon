import { Link } from "@/i18n/navigation";
import type { LawCell, LawLink, LawTopic } from "@/lib/places/compare-law";
import type { PlacesTranslator } from "./translator";

function ArticleLinks({ links, t }: { links: LawLink[]; t: PlacesTranslator }) {
  if (links.length === 0) return null;
  return (
    <ul className="mb-0 flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {links.map((l) => (
        <li key={l.label}>
          {l.inSolon ? (
            <Link href={l.href} prefetch={false} className="font-medium underline">
              {l.label}
            </Link>
          ) : (
            <a href={l.href} rel="noopener noreferrer" className="font-medium underline">
              {l.label}
              <span className="text-fg-tertiary"> {t("compare.law.atPublisher")}</span>
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

const period = (from: string, to: string | null, t: PlacesTranslator) =>
  to ? t("compare.law.period", { from, to }) : t("compare.law.since", { from });

/** A place's answer on the scale: the point, what put it there, the articles and their words. */
function Coded({
  cell,
  t,
}: {
  cell: LawCell & { coding: NonNullable<LawCell["coding"]> };
  t: PlacesTranslator;
}) {
  const c = cell.coding;
  return (
    <li className="min-w-0 space-y-2 rounded-surface border border-default bg-surface-base p-4">
      <p className="mb-0 font-semibold text-fg-primary">
        {cell.name}
        {c.via && (
          <span className="font-normal text-fg-tertiary">
            {" "}
            · {t("compare.law.via", { place: c.via })}
          </span>
        )}
      </p>
      <p className="mb-0 text-sm text-fg-secondary">{c.reading}</p>
      <ArticleLinks links={c.provisions} t={t} />
      <details className="text-sm">
        <summary className="min-h-11 cursor-pointer py-2 font-medium text-fg-primary">
          {t("compare.law.words")}
        </summary>
        <div className="space-y-3 pt-1">
          {c.quotes.map((q) => (
            <figure key={q.text.slice(0, 48)} className="mb-0 space-y-1">
              <blockquote
                lang={q.lang}
                className="mb-0 whitespace-pre-line border-l-2 border-default pl-3 text-fg-primary"
              >
                {q.text}
              </blockquote>
              {q.translation && (
                <p className="mb-0 text-xs text-fg-secondary">
                  <span className="text-fg-tertiary">{t("compare.law.translation")} </span>
                  {q.translation}
                </p>
              )}
            </figure>
          ))}
          <p className="mb-0 text-xs text-fg-secondary">
            <span className="font-semibold text-fg-primary">
              {t(`compare.law.confidence.${c.confidence}`)}
            </span>{" "}
            {c.confidenceNote}
          </p>
          {c.open && (
            <p className="mb-0 text-xs text-fg-secondary">
              <span className="font-semibold text-fg-primary">{t("compare.law.open")}</span>{" "}
              {c.open}
            </p>
          )}
          <p className="mb-0 text-xs text-fg-tertiary">
            {c.settled
              ? t("compare.law.settled", { by: c.codedBy })
              : t("compare.law.awaiting", { by: c.codedBy })}
          </p>
        </div>
      </details>
    </li>
  );
}

/**
 * One topic: the scale, from the end that leaves the most to the person to the
 * end that leaves the least, with each place on the point its own law puts it
 * and the words that put it there. Then, apart and labelled, what is reported
 * about enforcement: who said it, for when, and how far it can be trusted.
 */
function Topic({ topic, t }: { topic: LawTopic; t: PlacesTranslator }) {
  const points = topic.freer === "higher" ? [...topic.scale].reverse() : topic.scale;
  const uncoded = topic.cells.filter((c) => !c.coding);
  const anyEnforcement = topic.cells.some((c) => c.enforcement.length > 0);
  return (
    <article className="space-y-5 rounded-surface border border-default bg-surface-raised p-4 sm:p-6">
      <header className="space-y-1">
        <h3 className="mb-0 text-lg font-semibold text-fg-primary">{topic.label}</h3>
        <p className="mb-0 text-fg-secondary">{topic.question}</p>
      </header>

      {topic.order && topic.order.length >= 2 && (
        <p className="mb-0 font-medium text-fg-primary">
          {topic.order[0]!.rank === topic.order.at(-1)!.rank
            ? t("compare.law.same")
            : t("compare.law.freest", {
                place: topic.order
                  .filter((o) => o.rank === 1)
                  .map((o) => o.name)
                  .join(", "),
              })}
        </p>
      )}

      <section aria-label={t("compare.law.says")} className="space-y-3">
        <p className="mb-0 text-xs font-semibold uppercase tracking-caps text-fg-tertiary">
          {t("compare.law.says")}
        </p>
        {topic.freer && (
          <p className="mb-0 flex justify-between text-xs text-fg-tertiary">
            <span>{t("compare.law.freerEnd")}</span>
            <span aria-hidden="true">↓</span>
            <span>{t("compare.law.lessFreeEnd")}</span>
          </p>
        )}
        <ol className="mb-0 space-y-3">
          {points.map((point) => {
            const here = topic.cells.filter((c) => c.coding?.value === point.value);
            return (
              <li key={point.value} className="space-y-2">
                <div className={here.length === 0 ? "opacity-70" : undefined}>
                  <p className="mb-0 text-sm font-semibold text-fg-primary">{point.label}</p>
                  <p className="mb-0 text-xs text-fg-secondary">{point.definition}</p>
                </div>
                {here.length > 0 && (
                  <ul className="mb-0 grid gap-2 md:grid-cols-2">
                    {here.map((cell) => (
                      <Coded
                        key={cell.slugPath}
                        cell={cell as Parameters<typeof Coded>[0]["cell"]}
                        t={t}
                      />
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
        {uncoded.length > 0 && (
          <p className="mb-0 text-sm text-fg-secondary">
            {t("compare.law.notCoded", { places: uncoded.map((c) => c.name).join(", ") })}
          </p>
        )}
        {topic.freer && (
          <p className="mb-0 text-xs text-fg-tertiary">{t("compare.law.freerNote")}</p>
        )}
      </section>

      <section
        aria-label={t("compare.law.enforced")}
        className="space-y-3 rounded-surface border border-dashed border-default p-4"
      >
        <p className="mb-0 text-xs font-semibold uppercase tracking-caps text-fg-tertiary">
          {t("compare.law.enforced")}
        </p>
        <p className="mb-0 text-xs text-fg-secondary">{t("compare.law.enforcedIntro")}</p>
        {!anyEnforcement ? (
          <p className="mb-0 text-sm text-fg-secondary">{t("compare.law.noEnforcementAny")}</p>
        ) : (
          <ul className="mb-0 space-y-3">
            {topic.cells.map((cell) => (
              <li key={cell.slugPath} className="space-y-2">
                <p className="mb-0 text-sm font-semibold text-fg-primary">{cell.name}</p>
                {cell.enforcement.length === 0 ? (
                  <p className="mb-0 text-sm text-fg-secondary">{t("compare.law.noEnforcement")}</p>
                ) : (
                  <ul className="mb-0 space-y-2">
                    {cell.enforcement.map((e) => (
                      <li key={e.recordKey} className="space-y-1 text-sm">
                        <p className="mb-0 text-fg-primary">{e.summary}</p>
                        <p className="mb-0 text-xs text-fg-secondary">
                          {t("compare.law.statedBy", {
                            by: e.statedBy,
                            period: period(e.from, e.to, t),
                          })}
                          {e.via && <> · {t("compare.law.about", { place: e.via })}</>}
                        </p>
                        <p className="mb-0 text-xs text-fg-secondary">
                          <span className="font-semibold text-fg-primary">
                            {t(`compare.law.confidence.${e.confidence}`)}
                          </span>{" "}
                          {e.confidenceNote}
                        </p>
                        <ul className="mb-0 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                          {e.sources.map((s) => (
                            <li key={s.url}>
                              <a
                                href={s.url}
                                rel="noopener noreferrer"
                                title={t("compare.law.read", { on: s.read })}
                                className="text-fg-tertiary underline"
                              >
                                {s.publisher}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        )}
        {topic.wanted && (
          <p className="mb-0 text-xs text-fg-tertiary">
            {t("compare.law.wanted", { wanted: topic.wanted })}
          </p>
        )}
      </section>
      <p className="mb-0 text-xs text-fg-tertiary">{topic.author}</p>
    </article>
  );
}

/** What the law says on each topic coded for the places compared, and, apart, how it is enforced. */
export default function LawComparison({ topics, t }: { topics: LawTopic[]; t: PlacesTranslator }) {
  if (topics.length === 0) return null;
  // A topic two places answer is a comparison; one only one place answers is kept, folded.
  const coded = (topic: LawTopic) => topic.cells.filter((c) => c.coding).length;
  const single = topics[0]!.cells.length < 2;
  const full = topics.filter((topic) => single || coded(topic) >= 2);
  const few = topics.filter((topic) => !single && coded(topic) < 2);
  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="mb-0 text-xl font-semibold text-fg-primary">{t("compare.law.title")}</h2>
        <p className="mb-0 max-w-3xl text-sm text-fg-secondary">{t("compare.law.intro")}</p>
      </div>
      {full.map((topic) => (
        <Topic key={topic.key} topic={topic} t={t} />
      ))}
      {few.length > 0 && (
        <div className="space-y-2">
          <p className="mb-0 text-sm font-semibold text-fg-primary">{t("compare.law.fewTitle")}</p>
          {few.map((topic) => (
            <details
              key={topic.key}
              className="rounded-surface border border-default bg-surface-base px-4"
            >
              <summary className="flex min-h-11 cursor-pointer items-center py-2 text-sm">
                <span className="font-medium text-fg-primary">{topic.label}</span>
                <span className="ml-2 text-fg-tertiary">
                  {t("compare.law.codedFor", {
                    places: topic.cells
                      .filter((c) => c.coding)
                      .map((c) => c.name)
                      .join(", "),
                  })}
                </span>
              </summary>
              <div className="pb-4">
                <Topic topic={topic} t={t} />
              </div>
            </details>
          ))}
        </div>
      )}
    </section>
  );
}
