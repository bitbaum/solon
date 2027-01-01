import { cookies } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Disclosure from "@/components/ui/disclosure";
import MovesView from "@/components/places/moves-view";
import { getPathname, Link } from "@/i18n/navigation";
import { toLocale, type Locale } from "@/i18n/routing";
import { CURRENCY_COOKIE, displayCurrencyOf, RATES } from "@/lib/config/money";
import { moveEventsAt } from "@/lib/config/moves/events";
import { placesConfig } from "@/lib/config/places";
import { findSource } from "@/lib/config/places/schema";
import { SERIES_NOTES } from "@/lib/config/statistics/series-notes";
import { db } from "@/lib/db/client";
import { loadChain } from "@/lib/places/chain";
import { hasFlows, loadFlowPartners, loadPlaceFlows } from "@/lib/places/flows";
import { chosen, measureIn, partnersIn } from "@/lib/places/moves-view";
import { findPlace } from "@/lib/places/paths";
import { movesHref, placeHref } from "@/lib/places/place-href";
import { localized } from "@/lib/places/place-view";
import { placeLabels } from "@/lib/statistics/read";
import { noteFor } from "@/lib/statistics/series-notes";

// Rendered on every visit, as a place's own page is: the counts are kept in memory for a few
// minutes (lib/places/flows), and no rendered page is kept on the server's disk.
export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; slug: string[] }>;
type Search = Promise<{ year?: string; count?: string; currency?: string }>;

const pathOf = (slug: string[]) => slug.map(decodeURIComponent).join("/");
const today = () => new Date().toISOString().slice(0, 10);

/** The place at the path and its name in the reader's language; null where there is none. */
async function placeAt(slug: string[], locale: Locale) {
  const place = await findPlace(db, placesConfig, pathOf(slug));
  if (!place) return null;
  const name = (await placeLabels(db, placesConfig, [place.id], locale)).get(place.id)?.name;
  return { ...place, name: name ?? place.canonicalPath };
}

export async function generateMetadata({ params }: { params: Params }) {
  const { locale: raw, slug } = await params;
  const locale = toLocale(raw);
  const place = await placeAt(slug, locale);
  if (!place) return {};
  const t = await getTranslations({ locale, namespace: "Moves" });
  const held = await hasFlows(db, placesConfig, place.id);
  return held
    ? { title: t("title", { place: place.name }), description: t("cardLead") }
    : { title: t("none.title", { place: place.name }), robots: { index: false } };
}

/**
 * Who arrives in a place and who leaves it, from and to where, year by year:
 * /places/moves/<the place's path>, for every place flows are held for
 * (design: docs/design/2026-12-moves.md). Nothing here names a country, a
 * publisher or a measure: the counts are the read layer's, what they leave
 * out is the source's note, and the dated events are the place's own content.
 */
export default async function PlaceMovesPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Search;
}) {
  const { locale: raw, slug } = await params;
  const locale = toLocale(raw);
  setRequestLocale(locale);
  const place = await placeAt(slug, locale);
  if (!place) notFound();
  if (place.canonicalPath !== pathOf(slug)) {
    permanentRedirect(getPathname({ href: movesHref(place.canonicalPath), locale }));
  }
  const t = await getTranslations({ locale, namespace: "Moves" });
  const asked = await searchParams;
  const flows = await loadPlaceFlows(db, placesConfig, place.id);
  const wanted = displayCurrencyOf(asked.currency, (await cookies()).get(CURRENCY_COOKIE)?.value);
  const measures = (flows?.measures ?? []).map((m) => measureIn(m, wanted, RATES));
  const opened = chosen(measures, asked);
  const back = (
    <Link
      href={placeHref(place.canonicalPath)}
      className="inline-flex min-h-11 items-center text-sm text-fg-secondary underline underline-offset-4"
    >
      {t("none.back", { place: place.name })}
    </Link>
  );

  if (!flows || !opened) {
    // No count is held for it. Say so, and show the way on: the nearest place it lies in that has one.
    const chain = (await loadChain(db, place.id, today())).filter(
      (c) => c.depth !== null && c.depth > 0 && c.canonicalPath,
    );
    let above: { name: string; path: string } | null = null;
    for (const c of chain) {
      if (await hasFlows(db, placesConfig, c.id)) {
        const name = (await placeLabels(db, placesConfig, [c.id], locale)).get(c.id)?.name;
        above = { name: name ?? c.canonicalPath!, path: c.canonicalPath! };
        break;
      }
    }
    return (
      <main className="section-shell py-section-tight max-md:pt-4" data-moves-none>
        <div className="kicker">{t("kicker")}</div>
        <h1 className="headline mt-4 max-w-4xl text-3xl sm:text-4xl">
          {t("none.title", { place: place.name })}
        </h1>
        <p className="mt-5 max-w-copy text-fg-secondary">{t("none.text", { place: place.name })}</p>
        <div className="mt-8 flex flex-col items-start gap-3">
          {above && (
            <Link href={movesHref(above.path)} className="btn-primary min-h-11">
              {t("none.above", { place: above.name })}
            </Link>
          )}
          {back}
        </div>
      </main>
    );
  }

  const period = flows.periods.find((p) => p.year === opened.year)!;
  const partners = partnersIn(
    await loadFlowPartners(db, placesConfig, place.id, flows, period.from, locale),
    flows,
    measures,
    opened.year,
    RATES,
  );

  // What the counts leave out and when counting changed: each source's own note.
  const notes = flows.sources.flatMap((s) => {
    const source = findSource(placesConfig, s.sourceKey);
    const note = noteFor(SERIES_NOTES, placesConfig, {
      source: s.sourceKey,
      metric: flows.measures[0]!.metric,
      place: place.id,
    });
    return source ? [{ source, note, retrievedAt: s.retrievedAt }] : [];
  });
  const said = (text: Parameters<typeof localized>[0] | undefined) =>
    text ? localized(text, locale) : null;
  const caveat = said(notes.find((n) => n.note?.reliability)?.note?.reliability);
  const limits = notes.flatMap((n) =>
    [n.note?.reliability, n.note?.methodology, ...(n.note?.limits ?? [])].flatMap(
      (text) => said(text) ?? [],
    ),
  );
  const breaks = notes.flatMap((n) =>
    (n.note?.breaks ?? []).map((b) => ({
      x: b.from.slice(0, 4),
      label: localized(b.says, locale),
    })),
  );
  const happened = moveEventsAt(place.canonicalPath);
  const day = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });
  const heading = "headline text-2xl";

  return (
    <main className="section-shell py-section-tight max-md:pt-4" data-moves>
      <header className="mb-5 md:mb-12">
        <h1 className="kicker">{t("title", { place: place.name })}</h1>
      </header>
      <div className="max-w-5xl space-y-10 md:space-y-16">
        <MovesView
          place={place.name}
          measures={measures}
          kind={opened.kind}
          year={opened.year}
          partners={partners}
          partnersYear={opened.year}
          marks={(happened?.events ?? []).map((e) => ({
            x: e.effective.slice(0, 4),
            label: e.title.en,
          }))}
          breaks={breaks}
          events={(happened?.events ?? []).map((e) => ({
            year: Number(e.effective.slice(0, 4)),
            title: e.title.en,
            href: e.evidence[0]?.url ?? null,
          }))}
          eventsNote={happened ? t("eventsNote") : null}
          caveat={caveat}
          convertedNote={t("converted", { currency: wanted })}
        />

        {happened && (
          <Disclosure
            className="max-w-3xl"
            title={t("allEvents", {
              count: happened.events.length,
              from: happened.events[0]!.effective.slice(0, 4),
              to: happened.events.at(-1)!.effective.slice(0, 4),
            })}
          >
            <p lang="en" className="text-sm text-fg-tertiary">
              {happened.rule} {happened.leftOut}
            </p>
            <ol className="divide-y divide-subtle border-y border-subtle" data-moves-events>
              {happened.events.map((event) => (
                <li
                  key={event.slug}
                  className="grid gap-x-6 gap-y-1 py-4 sm:grid-cols-[7.5rem_1fr]"
                >
                  <time
                    dateTime={event.effective}
                    className="text-sm tabular-nums text-fg-tertiary sm:pt-0.5"
                  >
                    {day.format(new Date(event.effective))}
                  </time>
                  <div className="space-y-1">
                    <div lang="en" className="space-y-1">
                      <p className="font-semibold text-fg-primary">{event.title.en}</p>
                      <p className="text-fg-secondary">{event.summary.en}</p>
                    </div>
                    <p className="text-sm text-fg-secondary">
                      {t("who", { names: event.actors.map((a) => a.name).join(", ") })}
                    </p>
                    <ul className="text-sm text-fg-tertiary">
                      {event.evidence.map((e) => (
                        <li key={e.url}>
                          <a
                            href={e.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            lang="en"
                            className="inline-flex min-h-11 items-center underline underline-offset-4"
                          >
                            {e.publisher} ↗
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </Disclosure>
        )}

        <section className="max-w-3xl space-y-4" aria-labelledby="moves-limits">
          <h2 id="moves-limits" className={heading}>
            {t("limits")}
          </h2>
          {limits.length + breaks.length > 0 && (
            <ul className="divide-y divide-subtle border-y border-subtle text-sm text-fg-secondary sm:text-base">
              {[...limits, ...breaks.map((b) => b.label)].map((line) => (
                <li key={line} className="py-2.5">
                  {line}
                </li>
              ))}
            </ul>
          )}
          <ul className="text-sm text-fg-tertiary">
            {notes.map(({ source, retrievedAt }) => (
              <li key={source.key}>
                <a
                  href={source.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  {t("source", {
                    publisher: source.publisher,
                    date: day.format(new Date(retrievedAt)),
                  })}{" "}
                  ↗
                </a>
              </li>
            ))}
          </ul>
          {back}
        </section>
      </div>
    </main>
  );
}
