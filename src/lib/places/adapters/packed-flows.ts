/**
 * What moved between places year by year, packed: one row per pair of places
 * holding, for each thing counted, a value per year. A matrix of every pair
 * over decades is a few hundred thousand numbers; written one object per
 * number it would be twenty times the bytes. Format only: which scheme the
 * places' codes belong to, and which metric (and currency) each thing counted
 * is, are the source's `options`.
 */
import { z } from "zod";
import type { BatchFlowInput } from "../importer/batch";
import { fiscalYearPeriod } from "./csv-facts";
import type { Adapter } from "./types";

const packedFlows = z
  .object({
    years: z.array(z.number().int()).min(1),
    /** What each pair's lists count, in their order. */
    measures: z.array(z.string().min(1)).min(1),
    /** [code, name]: a pair names its places by position. The name is for whoever reads the file. */
    places: z.array(z.tuple([z.string().min(1), z.string()])).min(2),
    /** [from, to, then one list per measure: a value per year, null where the source states none]. */
    pairs: z.array(
      z.tuple([z.number().int().min(0), z.number().int().min(0)], z.array(z.number().nullable())),
    ),
  })
  .superRefine((file, ctx) => {
    file.pairs.forEach(([from, to, ...lists], i) => {
      const fits =
        from < file.places.length &&
        to < file.places.length &&
        lists.length === file.measures.length &&
        lists.every((list) => list.length === file.years.length);
      if (!fits) {
        ctx.addIssue({
          code: "custom",
          path: ["pairs", i],
          message: "names a place the file lacks, or its lists do not fit the measures and years",
        });
      }
    });
  });
export type PackedFlows = z.infer<typeof packedFlows>;

const packedFlowsOptions = z.object({
  place: z.object({ scheme: z.string().min(1) }),
  /** By the file's name for a thing counted: the metric it is, and the currency of an amount. */
  measures: z.record(
    z.string(),
    z.object({
      metric: z.string().min(1),
      currency: z
        .string()
        .regex(/^[A-Z]{3}$/)
        .optional(),
    }),
  ),
});
type PackedFlowsOptions = z.infer<typeof packedFlowsOptions>;

export const packedFlowsAdapter: Adapter<PackedFlows, PackedFlowsOptions> = {
  key: "packed_flows",
  version: "1",
  schema: packedFlows,
  options: packedFlowsOptions,
  map: (file, { pack, options }) => {
    if (!pack) {
      throw new Error("flows run between a pack's places; the source names none");
    }
    const measures = file.measures.map((name) => {
      const measure = options.measures[name];
      if (!measure) {
        throw new Error(`the file counts "${name}", which the source's options do not name`);
      }
      return measure;
    });
    const periods = file.years.map((year) => fiscalYearPeriod(year, pack.fiscalYear.startMonthDay));
    const ref = (index: number) => ({
      scheme: options.place.scheme,
      value: file.places[index]![0],
    });
    const flows: BatchFlowInput[] = [];
    for (const [from, to, ...lists] of file.pairs) {
      lists.forEach((list, m) => {
        list.forEach((value, y) => {
          if (value === null) return;
          flows.push({
            from: ref(from),
            to: ref(to),
            metricKey: measures[m]!.metric,
            ...periods[y]!,
            value,
            currency: measures[m]!.currency ?? null,
          });
        });
      });
    }
    return { pack: pack.key, jurisdictions: [], flows };
  },
};

/** One counted move, as a reader of a publisher's files yields it. */
export interface CountedMove {
  measure: string;
  /** The places' codes in the scheme the source's options name. */
  from: string;
  to: string;
  year: number;
  value: number;
}

/** Packs counted moves into the file this adapter reads; `names` is each code's name. */
export function packFlows(
  measures: readonly string[],
  moves: readonly CountedMove[],
  names: ReadonlyMap<string, string>,
): PackedFlows {
  const years = [...new Set(moves.map((m) => m.year))].sort((a, b) => a - b);
  const codes = [...new Set(moves.flatMap((m) => [m.from, m.to]))].sort();
  const place = new Map(codes.map((code, i) => [code, i]));
  const year = new Map(years.map((y, i) => [y, i]));
  const pairs = new Map<string, PackedFlows["pairs"][number]>();
  for (const move of moves) {
    const m = measures.indexOf(move.measure);
    if (m < 0) throw new Error(`"${move.measure}" is not one of the measures packed`);
    const key = `${move.from}>${move.to}`;
    let pair = pairs.get(key);
    if (!pair) {
      pair = [
        place.get(move.from)!,
        place.get(move.to)!,
        ...measures.map(() => years.map((): number | null => null)),
      ];
      pairs.set(key, pair);
    }
    (pair[2 + m] as (number | null)[])[year.get(move.year)!] = move.value;
  }
  return {
    years,
    measures: [...measures],
    places: codes.map((code) => [code, names.get(code) ?? code]),
    pairs: [...pairs.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]),
  };
}

/** The file's text: a pair a line, so a changed count is a changed line. */
export const packedFlowsText = (file: PackedFlows): string =>
  `{"years":${JSON.stringify(file.years)},\n"measures":${JSON.stringify(file.measures)},\n"places":${JSON.stringify(file.places)},\n"pairs":[\n${file.pairs.map((p) => JSON.stringify(p)).join(",\n")}\n]}\n`;
