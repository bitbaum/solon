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
  evidence: z.array(evidenceSchema).min(1),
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
    if (n.evidence.some((e) => !e.unchecked && e.expect.length === 0)) {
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
