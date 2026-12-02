import { Meter } from "@bitbaum/chartkit/react";
import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Disclosure from "@/components/ui/disclosure";
import type { PlaceNode } from "@/lib/law/places";
import { authorityName, readerAuthorityNames } from "@/lib/law/authority-names";
import type { LawTranslator } from "./coverage-report";

/** Tiles shown before the rest fold: enough for the places most readers live in. */
const SHOWN = 8;
/** A place with fewer acts is a start, not yet a body of law: it waits in the folded list. */
const DEEP = 10;

/**
 * The number a place's own page prints and lists ("16,076 acts found" on
 * /law/place/uk): the acts the register lists as in force, plus those whose
 * publisher states no status. The headline is the sum of these, so it equals
 * what the place pages show. Acts whose text Solon holds are a subset of them
 * (about a fifth have no text read yet); that figure is on the coverage page,
 * beside this one, never in place of it.
 */
const actsOf = (node: PlaceNode) => node.inForce + node.statusNotStated;
const everyNode = (nodes: readonly PlaceNode[]): PlaceNode[] =>
  nodes.flatMap((n) => [n, ...everyNode(n.children)]);

/**
 * Where the law Solon holds comes from, as a picture: the places with the
 * most law first, each a tile with its count and a bar against the largest,
 * so a reader sees at once what is deep and what is thin. The rest fold, and
 * the cantons, states and communes under a country are one row more.
 */
export default async function LawPlaces({
  places,
  t,
}: {
  places: readonly PlaceNode[];
  t: LawTranslator;
}) {
  if (places.length === 0) return null;
  const names = await readerAuthorityNames();
  const number = new Intl.NumberFormat(await getLocale());
  const ranked = [...places].sort((a, b) => actsOf(b) - actsOf(a));
  const largest = Math.max(1, actsOf(ranked[0]!));
  const nodes = everyNode(places);
  const total = nodes.reduce((sum, n) => sum + actsOf(n), 0);
  const shown = ranked.filter((n, i) => i === 0 || (i < SHOWN && actsOf(n) >= DEEP));
  const rest = ranked.slice(shown.length);
  const withParts = ranked.filter((c) => c.children.length > 0);
  const below = nodes.length - places.length;

  const tile = (node: PlaceNode) => (
    <li key={node.key} className="min-w-0">
      <Link
        href={`/law/place/${node.key}`}
        className="flex h-full min-h-11 flex-col gap-2 rounded-surface border border-default bg-surface-base px-4 py-3 transition-colors hover:bg-surface-raised"
      >
        <span className="truncate font-medium text-fg-primary">
          {authorityName(names, node.key) || node.name}
        </span>
        <span className="text-xl font-bold tabular-nums leading-none text-fg-primary">
          {number.format(actsOf(node))}
        </span>
        <Meter
          value={actsOf(node)}
          max={largest}
          label={t("index.placeActs", { count: actsOf(node) })}
          tone="neutral"
          showValue={false}
        />
      </Link>
    </li>
  );
  const grid = (list: readonly PlaceNode[]) => (
    <ul data-fc-avoid className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {list.map(tile)}
    </ul>
  );

  return (
    <section className="space-y-4" aria-labelledby="law-browse">
      <div className="space-y-1">
        <h2 id="law-browse" className="headline text-2xl text-fg-primary">
          {t("index.browseTitle")}
        </h2>
        <p className="text-sm text-fg-secondary">
          {t("index.held", { acts: number.format(total), places: number.format(nodes.length) })}
        </p>
      </div>
      {grid(shown)}
      {rest.length > 0 && (
        <Disclosure
          title={t("index.allPlaces", { count: rest.length })}
          hint={rest
            .slice(0, 6)
            .map((n) => authorityName(names, n.key) || n.name)
            .join(" · ")}
        >
          {grid(rest)}
        </Disclosure>
      )}
      {withParts.length > 0 && (
        <Disclosure title={t("index.regionsTitle")} hint={t("index.regionsHint", { count: below })}>
          {withParts.map((country) => (
            <div key={country.key} className="space-y-2">
              <h3 className="text-sm font-semibold text-fg-secondary">
                {authorityName(names, country.key) || country.name}
              </h3>
              <ul className="divide-y divide-default rounded-surface border border-default">
                {country.children.map((region) => (
                  <li key={region.key}>
                    {region.children.length === 0 ? (
                      <RegionLink node={region} label={authorityName(names, region.key)} t={t} />
                    ) : (
                      <details className="group">
                        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 px-4 py-2 hover:bg-surface-raised [&::-webkit-details-marker]:hidden">
                          <span className="font-medium text-fg-primary">
                            {authorityName(names, region.key) || region.name}
                          </span>
                          <span className="shrink-0 text-sm text-fg-tertiary">
                            {t("index.communes", { count: region.children.length })}
                          </span>
                        </summary>
                        <ul className="divide-y divide-default border-t border-default">
                          <li>
                            <RegionLink
                              node={region}
                              label={authorityName(names, region.key)}
                              t={t}
                            />
                          </li>
                          {region.children.map((commune) => (
                            <li key={commune.key} className="pl-4">
                              <RegionLink
                                node={commune}
                                label={authorityName(names, commune.key)}
                                t={t}
                              />
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Disclosure>
      )}
    </section>
  );
}

function RegionLink({ node, label, t }: { node: PlaceNode; label: string; t: LawTranslator }) {
  return (
    <Link
      href={`/law/place/${node.key}`}
      className="flex min-h-11 items-center justify-between gap-4 px-4 py-2 hover:bg-surface-raised"
    >
      <span className="min-w-0 text-fg-primary">{label || node.name}</span>
      <span className="shrink-0 text-sm tabular-nums text-fg-tertiary">
        {t("index.placeActs", { count: actsOf(node) })}
      </span>
    </Link>
  );
}
