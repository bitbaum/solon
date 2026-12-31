/**
 * How a held series is counted and how far it can be trusted, said by its publisher and cited to
 * the page that says it. A note belongs to a source; a line for one measure of that source, or for
 * one place in it, says more where the publisher does, and the most specific line answers. The
 * model names no country: a new office's series join by the lines their source brings.
 */
import { z } from "zod";
import { findSource, localizedTextSchema, type PlacesConfig } from "@/lib/config/places/schema";
import { evidenceSchema, placeId, placeSchema } from "./gaps";

export const seriesNoteSchema = z.object({
  /** A key of the source registry. */
  source: z.string().min(1),
  /** Only this measure of the source; every measure of it without. */
  metric: z.string().min(1).optional(),
  /** Only this place's figures; every place's without. */
  place: placeSchema.optional(),
  /** What is counted, from which records or survey. */
  methodology: localizedTextSchema,
  /** What limits it: coverage, breaks in the series, estimates, what it leaves out. */
  reliability: localizedTextSchema,
  /** What else it leaves out, a line each, where a page lists them one by one. */
  limits: z.array(localizedTextSchema).default([]),
  /**
   * Periods from which the publisher counts differently, so the figures before do not compare
   * directly with those from then on: the first day counted the new way, and what changed.
   */
  breaks: z.array(z.object({ from: z.iso.date(), says: localizedTextSchema })).default([]),
  evidence: z.array(evidenceSchema).min(1),
  /**
   * What another publisher says about the same quantity for the same place: its own figure, or
   * that it has none and why. Each is shown beside the note under its publisher's name and is
   * never merged with the series: where two authorities count one territory, a reader sees both.
   */
  others: z
    .array(
      z.object({
        publisher: z.string().min(1),
        says: localizedTextSchema,
        evidence: z.array(evidenceSchema).min(1),
      }),
    )
    .default([]),
});
export type SeriesNote = z.infer<typeof seriesNoteSchema>;

const idOf = (n: SeriesNote) =>
  [n.source, n.metric ?? "*", n.place ? placeId(n.place) : "*"].join(" ");

/** Parses the lines and refuses one that names a source or a measure the registry does not hold. */
export function defineSeriesNotes(
  input: readonly unknown[],
  config: Pick<PlacesConfig, "sources" | "metrics">,
): SeriesNote[] {
  const notes = input.map((n) => seriesNoteSchema.parse(n));
  const seen = new Set<string>();
  for (const n of notes) {
    const id = idOf(n);
    if (seen.has(id)) throw new Error(`the note "${id}" is written twice`);
    seen.add(id);
    if (!config.sources.some((s) => s.key === n.source)) {
      throw new Error(`the note "${id}" names no source of the registry`);
    }
    if (n.metric && !config.metrics.some((m) => m.key === n.metric)) {
      throw new Error(`the note "${id}" names no measure of the registry`);
    }
    const cited = [...n.evidence, ...n.others.flatMap((o) => o.evidence)];
    if (cited.some((e) => !e.unchecked && e.expect.length === 0)) {
      throw new Error(`the note "${id}" must name the words it relies on`);
    }
  }
  return notes;
}

/** The most specific line for a figure: its place and measure, then its measure, then its place, then the source. */
export function noteFor(
  notes: readonly SeriesNote[],
  config: Pick<PlacesConfig, "sources">,
  figure: { source: string; metric: string; place?: string | null },
): SeriesNote | undefined {
  // A row recorded under a source's former key is still that source's.
  const source = findSource(config as PlacesConfig, figure.source)?.key ?? figure.source;
  const weight = (n: SeriesNote) => (n.metric ? 2 : 0) + (n.place ? 1 : 0);
  return notes
    .filter(
      (n) =>
        n.source === source &&
        (!n.metric || n.metric === figure.metric) &&
        (!n.place || placeId(n.place) === figure.place),
    )
    .sort((a, b) => weight(b) - weight(a))[0];
}
