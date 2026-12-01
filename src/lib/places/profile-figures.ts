/**
 * A place's figures for its profile (config: PROFILE_FIGURES): for each, the
 * first of its metrics the place holds, the latest value, where that value
 * stands among the countries reporting the same year, its recent trend and
 * where it comes from. A figure the place has no value for is left out; a
 * place with none shows no figures at all. Only a country is placed among the
 * countries: a region beside them would be measured against the wrong peers.
 */
import { sql } from "drizzle-orm";
import {
  PROFILE_FIGURES,
  PROFILE_MIN_PEERS,
  PROFILE_PEERS_SCHEME,
  PROFILE_TREND_YEARS,
  type ProfileFigureGroup,
} from "@/lib/config/places/profile-figures";
import type { Metric, PlacesConfig } from "@/lib/config/places/schema";
import type { Database } from "@/lib/db/client";
import { rowsOf } from "@/lib/db/rows";
import { metricPath } from "@/lib/statistics/present";
import { figureSource } from "@/lib/statistics/source";
import { localized } from "./place-view";

export interface ProfileFigureView {
  key: string;
  group: ProfileFigureGroup;
  metricKey: string;
  label: string;
  unit: Metric["unit"];
  value: number;
  year: number;
  /** How many of the countries reporting that year have a lower value, of how many others. */
  position: { below: number; others: number } | null;
  trend: { year: number; value: number }[];
  publisher: string;
  href: string;
}

export async function loadProfileFigures(
  db: Database,
  config: PlacesConfig,
  jurisdictionId: string,
  locale: string,
): Promise<ProfileFigureView[]> {
  const metrics = new Map(config.metrics.map((m) => [m.key, m]));
  const keys = PROFILE_FIGURES.flatMap((f) => f.metrics).filter((k) => metrics.has(k));
  if (keys.length === 0) return [];
  const rows = rowsOf<{ metric_key: string; year: number; value: string; source_key: string }>(
    await db.execute(sql`
      SELECT f.metric_key, EXTRACT(YEAR FROM f.valid_from)::int AS year,
             f.value_numeric::text AS value, s.source_key
      FROM facts f JOIN sources s ON s.id = f.source_id
      WHERE f.jurisdiction_id = ${jurisdictionId} AND f.superseded_at IS NULL
        AND f.variant IS NULL AND f.value_numeric IS NOT NULL
        AND f.metric_key IN (${sql.join(
          keys.map((k) => sql`${k}`),
          sql`, `,
        )})
      ORDER BY f.metric_key, f.valid_from`),
  );
  const series = new Map<string, { year: number; value: number; sourceKey: string }[]>();
  for (const r of rows) {
    series.set(r.metric_key, [
      ...(series.get(r.metric_key) ?? []),
      { year: Number(r.year), value: Number(r.value), sourceKey: r.source_key },
    ]);
  }

  // Each figure's metric: the first of its list the place holds.
  const chosen = PROFILE_FIGURES.flatMap((figure) => {
    const metricKey = figure.metrics.find((k) => (series.get(k)?.length ?? 0) > 0);
    const metric = metricKey ? metrics.get(metricKey) : undefined;
    return metricKey && metric?.statistic
      ? [
          {
            figure,
            metricKey,
            metric,
            points: series.get(metricKey)!,
            latest: series.get(metricKey)!.at(-1)!,
          },
        ]
      : [];
  });
  if (chosen.length === 0) return [];

  // Where every latest value stands among the countries reporting that year: one query for all,
  // which finds none for a place that is not a country itself.
  const peers = new Map(
    rowsOf<{ metric_key: string; below: string; others: string }>(
      await db.execute(sql`
        SELECT w.metric_key,
               count(*) FILTER (WHERE f.value_numeric < w.value) AS below,
               count(*) FILTER (WHERE f.jurisdiction_id <> ${jurisdictionId}) AS others
        FROM (VALUES ${sql.join(
          chosen.map(
            (c) => sql`(${c.metricKey}, ${c.latest.year}::int, ${c.latest.value}::numeric)`,
          ),
          sql`, `,
        )}) AS w(metric_key, year, value)
        JOIN facts f ON f.metric_key = w.metric_key AND f.superseded_at IS NULL
          AND f.variant IS NULL AND f.value_numeric IS NOT NULL
          AND f.valid_from = make_date(w.year, 1, 1)
        WHERE EXISTS (
          SELECT 1 FROM jurisdiction_identifiers i
          WHERE i.jurisdiction_id = f.jurisdiction_id AND i.scheme = ${PROFILE_PEERS_SCHEME}
            AND i.superseded_at IS NULL
        ) AND EXISTS (
          SELECT 1 FROM jurisdiction_identifiers o
          WHERE o.jurisdiction_id = ${jurisdictionId} AND o.scheme = ${PROFILE_PEERS_SCHEME}
            AND o.superseded_at IS NULL
        )
        GROUP BY w.metric_key`),
    ).map((r) => [r.metric_key, { below: Number(r.below), others: Number(r.others) }]),
  );

  return chosen.map(({ figure, metricKey, metric, points, latest }) => {
    const position = peers.get(metricKey);
    return {
      key: figure.key,
      group: figure.group,
      metricKey,
      label: localized(metric.label, locale),
      unit: metric.unit,
      value: latest.value,
      year: latest.year,
      position: position && position.others + 1 >= PROFILE_MIN_PEERS ? position : null,
      trend:
        figure.trend === false
          ? []
          : points.filter((p) => p.year > latest.year - PROFILE_TREND_YEARS),
      publisher: figureSource(config, metric, latest.sourceKey, null).publisher,
      href: metricPath(metricKey),
    };
  });
}

/** The place a country's figures are held on, by its country code; null where Solon holds none. */
export async function countryPlaceId(db: Database, code: string): Promise<string | null> {
  const [row] = rowsOf<{ id: string }>(
    await db.execute(sql`
      SELECT jurisdiction_id AS id FROM jurisdiction_identifiers
      WHERE scheme = ${PROFILE_PEERS_SCHEME} AND value = ${code} AND superseded_at IS NULL
      LIMIT 1`),
  );
  return row?.id ?? null;
}
