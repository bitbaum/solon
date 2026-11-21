import { Link } from "@/i18n/navigation";
import Disclosure from "@/components/ui/disclosure";
import type { LawCell, LawLink, LawTopic } from "@/lib/places/compare-law";
import PlaceMark from "./place-mark";
import type { PlacesTranslator } from "./translator";

type CodedCell = LawCell & { coding: NonNullable<LawCell["coding"]> };

/** The scale's points from the end that leaves the most to the person; written order when the rubric names no free end. */
const fromFreer = (topic: LawTopic) =>
  topic.freer === "higher" ? [...topic.scale].reverse() : topic.scale;

/** A span of whole years reads as years ("2019–2025"); anything else keeps its days. */
export function period(from: string, to: string | null, t: PlacesTranslator): string {
  const year = (d: string) => d.slice(0, 4);
  if (!to) return t("compare.law.since", { from: from.endsWith("-01-01") ? year(from) : from });
  if (from.endsWith("-01-01") && to.endsWith("-12-31"))
    return year(from) === year(to) ? year(from) : `${year(from)}–${year(to)}`;
  return t("compare.law.period", { from, to });
}

// Static class names, so Tailwind sees each one.
const COLUMNS: Record<number, string> = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
};

function ArticleLinks({ links, t }: { links: LawLink[]; t: PlacesTranslator }) {
  if (links.length === 0) return null;
  return (
    <ul className="mb-0 flex flex-wrap gap-x-4 text-sm">
      {links.map((l) => (
        <li key={l.label}>
          {l.inSolon ? (
            <Link
              href={l.href}
              prefetch={false}
              className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
            >
              {l.label}
            </Link>
          ) : (
            <a
              href={l.href}
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
            >
              {l.label}
              <span className="text-fg-tertiary">&nbsp;↗</span>
              <span className="sr-only"> {t("compare.law.atPublisher")}</span>
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * The answer, drawn: the scale as a row of steps from the freer end, each
 * place's mark on the step its law puts it, and under it one line per place
 * that says the step in words. Read in two seconds; the why is folded below.
 */
function Scale({ topic, t }: { topic: LawTopic; t: PlacesTranslator }) {
  const points = fromFreer(topic);
  const indexed = topic.cells.map((cell, index) => ({ cell, index }));
  return (
    <figure className="mb-0 space-y-3">
      <div
        role="img"
        aria-label={indexed
          .filter(({ cell }) => cell.coding)
          .map(({ cell }) => `${cell.name}: ${cell.coding!.point}`)
          .join("; ")}
        className="space-y-1"
      >
        <ol className={`mb-0 grid gap-1 ${COLUMNS[points.length] ?? "grid-flow-col auto-cols-fr"}`}>
          {points.map((point) => {
            const here = indexed.filter(({ cell }) => cell.coding?.value === point.value);
            return (
              <li key={point.value} className="flex flex-col items-stretch gap-1.5">
                <span className="flex min-h-6 flex-wrap items-end justify-center gap-1">
                  {here.map(({ cell, index }) => (
                    <PlaceMark key={cell.slugPath} index={index} />
                  ))}
                </span>
                <span
                  aria-hidden
                  className={`block h-2 rounded-pill ${
                    here.length > 0 ? "bg-accent" : "bg-surface-overlay"
                  }`}
                />
              </li>
            );
          })}
        </ol>
        {topic.freer && (
          <p aria-hidden className="mb-0 flex justify-between gap-4 text-xs text-fg-tertiary">
            <span>{t("compare.law.freerEnd")}</span>
            <span className="text-right">{t("compare.law.lessFreeEnd")}</span>
          </p>
        )}
      </div>
      <figcaption>
        <ul className="mb-0 space-y-2">
          {indexed.map(({ cell, index }) => (
            <li key={cell.slugPath} className="flex items-start gap-3">
              <PlaceMark index={index} />
              <p className="mb-0 min-w-0 text-sm">
                <span className="font-semibold text-fg-primary">{cell.name}</span>
                <span className="text-fg-tertiary"> — </span>
                <span className={cell.coding ? "text-fg-primary" : "text-fg-tertiary"}>
                  {cell.coding ? cell.coding.point : t("compare.law.notCodedShort")}
                </span>
              </p>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}

/** Why a place stands where it does: the reading, the articles, the words, who coded it. */
function Why({ cell, index, t }: { cell: CodedCell; index: number; t: PlacesTranslator }) {
  const c = cell.coding;
  return (
    <li className="min-w-0 space-y-2">
      <p className="mb-0 flex items-center gap-2 font-semibold text-fg-primary">
        <PlaceMark index={index} />
        <span className="min-w-0">
          {cell.name}
          {c.via && (
            <span className="font-normal text-fg-tertiary">
              {" "}
              · {t("compare.law.via", { place: c.via })}
            </span>
          )}
        </span>
      </p>
      <p className="mb-0 text-fg-secondary">{c.reading}</p>
      <ArticleLinks links={c.provisions} t={t} />
      {c.quotes.length > 0 && (
        <details className="group">
          <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium text-fg-primary [&::-webkit-details-marker]:hidden">
            <span
              aria-hidden
              className="text-fg-tertiary transition-transform group-open:rotate-90 motion-reduce:transition-none"
            >
              ›
            </span>
            {t("compare.law.words")}
          </summary>
          <div className="space-y-3 pb-2">
            {c.quotes.map((q) => (
              <figure key={q.text.slice(0, 48)} className="mb-0 space-y-1">
                <blockquote
                  lang={q.lang}
                  className="mb-0 whitespace-pre-line border-l-2 border-default pl-3 text-fg-primary"
                >
                  {q.text}
                </blockquote>
                {q.translation && (
                  <p className="mb-0 pl-3 text-xs text-fg-secondary">{q.translation}</p>
                )}
              </figure>
            ))}
            {c.open && (
              <p className="mb-0 text-xs text-fg-secondary">
                <span className="font-semibold text-fg-primary">{t("compare.law.open")}</span>{" "}
                {c.open}
              </p>
            )}
          </div>
        </details>
      )}
      <p className="mb-0 text-xs text-fg-tertiary">
        {t(`compare.law.confidence.${c.confidence}`)}{" "}
        {c.settled
          ? t("compare.law.settled", { by: c.codedBy })
          : t("compare.law.awaiting", { by: c.codedBy })}
      </p>
    </li>
  );
}

const CONFIDENCE_STYLE = {
  high: "border-default text-fg-primary",
  medium: "border-default text-fg-secondary",
  low: "border-dashed border-default text-fg-tertiary",
} as const;

/** What is reported about enforcement, place by place: each statement, who made it, for when, how sure. */
function Enforcement({ topic, t }: { topic: LawTopic; t: PlacesTranslator }) {
  return (
    <div className="space-y-5">
      <p className="mb-0 text-xs text-fg-secondary">{t("compare.law.enforcedIntro")}</p>
      <ul className="mb-0 space-y-5">
        {topic.cells.map((cell, index) => (
          <li key={cell.slugPath} className="space-y-2">
            <p className="mb-0 flex items-center gap-2 font-semibold text-fg-primary">
              <PlaceMark index={index} />
              {cell.name}
            </p>
            {cell.enforcement.length === 0 ? (
              <p className="mb-0 text-fg-tertiary">{t("compare.law.noEnforcement")}</p>
            ) : (
              <ul className="mb-0 space-y-3 border-l-2 border-subtle pl-4">
                {cell.enforcement.map((e) => (
                  <li key={e.recordKey} className="space-y-1">
                    <p className="mb-0 text-fg-primary">{e.summary}</p>
                    <p className="mb-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-fg-tertiary">
                      <span
                        title={e.confidenceNote}
                        className={`rounded-pill border px-2 py-0.5 font-semibold ${CONFIDENCE_STYLE[e.confidence]}`}
                      >
                        {t(`compare.law.trust.${e.confidence}`)}
                      </span>
                      <span>{e.statedBy}</span>
                      <span aria-hidden>·</span>
                      <span>{period(e.from, e.to, t)}</span>
                      {e.via && (
                        <>
                          <span aria-hidden>·</span>
                          <span>{t("compare.law.about", { place: e.via })}</span>
                        </>
                      )}
                    </p>
                    <details className="text-xs">
                      <summary className="inline-flex min-h-11 cursor-pointer items-center text-fg-secondary">
                        {t("compare.law.whySure", { count: e.sources.length })}
                      </summary>
                      <div className="space-y-1 pb-1 text-fg-secondary">
                        <p className="mb-0">{e.confidenceNote}</p>
                        <ul className="mb-0 space-y-1">
                          {e.sources.map((s) => (
                            <li key={s.url}>
                              <a
                                href={s.url}
                                rel="noopener noreferrer"
                                className="text-fg-primary underline underline-offset-4"
                              >
                                {s.publisher}
                              </a>{" "}
                              <span className="text-fg-tertiary">
                                {t("compare.law.read", { on: s.read })}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </details>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      {topic.wanted && (
        <p className="mb-0 text-xs text-fg-tertiary">
          {t("compare.law.wanted", { wanted: topic.wanted })}
        </p>
      )}
    </div>
  );
}

/**
 * One topic: the question, the verdict in a sentence, the scale drawn with
 * every place on it. Then two folded parts a reader opens when they want
 * them: why each place stands there (articles, words), and, kept apart, what
 * is reported about enforcement.
 */
function Topic({ topic, t }: { topic: LawTopic; t: PlacesTranslator }) {
  const coded = topic.cells.flatMap((cell, index) =>
    cell.coding ? [{ cell: cell as CodedCell, index }] : [],
  );
  const reports = topic.cells.reduce((n, c) => n + c.enforcement.length, 0);
  const verdict =
    topic.order && topic.order.length >= 2
      ? topic.order[0]!.rank === topic.order.at(-1)!.rank
        ? t("compare.law.same")
        : t("compare.law.freest", {
            place: topic.order
              .filter((o) => o.rank === 1)
              .map((o) => o.name)
              .join(", "),
          })
      : null;
  return (
    <article className="space-y-4 rounded-surface border border-default bg-surface-raised p-4 sm:p-6">
      <header className="space-y-1">
        <h3 className="mb-0 text-lg font-semibold text-fg-primary">{topic.label}</h3>
        <p className="mb-0 text-sm text-fg-secondary">{topic.question}</p>
      </header>
      {verdict && <p className="mb-0 font-semibold text-fg-primary">{verdict}</p>}
      <Scale topic={topic} t={t} />

      <div className="space-y-2">
        <Disclosure
          title={t("compare.law.whyTitle")}
          hint={t("compare.law.whyHint", { count: coded.length })}
        >
          <ul className="mb-0 space-y-6">
            {coded.map(({ cell, index }) => (
              <Why key={cell.slugPath} cell={cell} index={index} t={t} />
            ))}
          </ul>
          <div className="space-y-2">
            <p className="mb-0 text-xs font-semibold uppercase tracking-caps text-fg-tertiary">
              {t("compare.law.scaleTitle")}
            </p>
            <ol className="mb-0 space-y-2">
              {fromFreer(topic).map((point, i) => (
                <li key={point.value} className="flex gap-3">
                  <span className="w-4 shrink-0 text-right text-xs tabular-nums text-fg-tertiary">
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium text-fg-primary">{point.label}</span>
                    <span className="block text-xs text-fg-secondary">{point.definition}</span>
                  </span>
                </li>
              ))}
            </ol>
            {topic.freer && (
              <p className="mb-0 text-xs text-fg-tertiary">{t("compare.law.freerNote")}</p>
            )}
            <p className="mb-0 text-xs text-fg-tertiary">{topic.author}</p>
          </div>
        </Disclosure>
        <Disclosure
          title={t("compare.law.enforced")}
          hint={
            reports > 0
              ? t("compare.law.enforcedHint", { count: reports })
              : t("compare.law.noEnforcementAny")
          }
          className="border-dashed"
        >
          <Enforcement topic={topic} t={t} />
        </Disclosure>
      </div>
    </article>
  );
}

/** What the law says on each topic coded for the places compared, and, apart, how it is enforced. */
export default function LawComparison({ topics, t }: { topics: LawTopic[]; t: PlacesTranslator }) {
  if (topics.length === 0) return null;
  // A topic two places answer is a comparison; one only one place answers is listed, folded.
  const coded = (topic: LawTopic) => topic.cells.filter((c) => c.coding).length;
  const single = topics[0]!.cells.length < 2;
  const full = topics.filter((topic) => single || coded(topic) >= 2);
  const few = topics.filter((topic) => !single && coded(topic) < 2);
  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <h2 className="mb-0 text-xl font-semibold text-fg-primary">{t("compare.law.title")}</h2>
        <p className="mb-0 max-w-2xl text-sm text-fg-secondary">{t("compare.law.intro")}</p>
      </div>
      {full.map((topic) => (
        <Topic key={topic.key} topic={topic} t={t} />
      ))}
      {few.length > 0 && (
        <Disclosure
          title={t("compare.law.fewTitle")}
          hint={few.map((topic) => topic.label).join(" · ")}
        >
          {few.map((topic) => (
            <Topic key={topic.key} topic={topic} t={t} />
          ))}
        </Disclosure>
      )}
    </section>
  );
}
