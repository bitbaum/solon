/**
 * Yearly series from a statistical office's PxWeb database (the software many national offices
 * publish their tables with), through its open API: one POST per series, answered as JSON-stat.
 * Format only: which office, which table, which labels fix each dimension and which metric the
 * series becomes are the source's `options`.
 *
 * Two traits of PxWeb decide how this reads:
 *
 * A value's code is its position in the table (`0` may be 2025 this year and 2026 the next), so a
 * code kept in config would silently read another row after the office's next edition. Config names
 * the office's own LABEL; the table's description is asked for its code at every read, and the
 * answer must carry that label again before a figure is taken from it. A renamed label fails
 * loudly.
 *
 * The answer is asked for as JSON-stat 1 (`json-stat`), whose cells were compared one by one with
 * the same tables' plain JSON (2026-12-27); the newer `json-stat2` of at least one installation
 * answers a single `1.0` for any query. A cell without a value is null and never stored as zero.
 */
import { z } from "zod";
import type { FactQuality } from "../vocabulary";
import type { BatchFactInput } from "../importer/batch";
import { decodeJsonEnvelope } from "../importer/envelope";
import type { Adapter } from "./types";

/** How the office writes a period, each naming exactly one year. */
const PERIODS = {
  /** `2025` */
  year: /^(\d{4})$/,
  /** `31.12.2025`: a count on a day of the year. */
  day: /^\d{1,2}\.\d{1,2}\.(\d{4})$/,
} as const;
/** The office's mark for a provisional figure, after the period. */
const PROVISIONAL = /\s*\(p\)$/;

const placeRef = z.object({ scheme: z.string().min(1), value: z.string().min(1) });
const seriesSchema = z
  .object({
    metric: z.string().min(1),
    /** The table, by its path under the database: folders, then the table's file. */
    table: z.array(z.string().min(1)).min(1),
    /** The dimension that holds the period, and how its labels are written. */
    time: z.object({
      dimension: z.string().min(1),
      written: z.enum(Object.keys(PERIODS) as [keyof typeof PERIODS]).default("year"),
    }),
    /** The office's label for every other dimension the series fixes. */
    where: z.record(z.string().min(1), z.string().min(1)).default({}),
    /**
     * A share the office publishes as two counts: the part's label over the whole's, in one
     * dimension. The figure stored is this division, and the series' note says so.
     */
    share: z
      .object({
        dimension: z.string().min(1),
        part: z.string().min(1),
        whole: z.string().min(1),
      })
      .optional(),
    /** A figure in per cent becomes a ratio with 100 here. */
    divideBy: z.number().positive().default(1),
    /** Where the office changes method and does not carry it back: the years this table is read for. */
    fromYear: z.number().int().optional(),
    toYear: z.number().int().optional(),
  })
  .refine((s) => !(s.share && s.share.dimension in s.where), {
    message: "the dimension of a share is not fixed as well",
  });
const pxwebOptions = z.object({
  /** The API's address of the database, language included. */
  api: z.url({ protocol: /^https$/ }),
  place: placeRef,
  series: z.array(seriesSchema).min(1),
  /** Between two questions about a table: the API answers 429 when asked faster than it allows. */
  paceMs: z.number().int().min(0).default(250),
});
type PxwebOptions = z.infer<typeof pxwebOptions>;
type PxwebSeries = PxwebOptions["series"][number];

const tableMeta = z.object({
  variables: z.array(
    z.object({
      code: z.string().min(1),
      values: z.array(z.string()),
      valueTexts: z.array(z.string()),
      elimination: z.boolean().optional(),
    }),
  ),
});

const dimension = z.object({
  category: z.object({
    index: z.record(z.string(), z.number().int().min(0)),
    label: z.record(z.string(), z.string()),
  }),
});
const answer = z.object({
  request: z.object({ url: z.string() }).loose(),
  response: z.object({
    dataset: z.object({
      dimension: z.looseObject({
        id: z.array(z.string().min(1)).min(1),
        size: z.array(z.number().int().min(0)).min(1),
      }),
      value: z.array(z.number().nullable()),
    }),
  }),
});
type Answer = z.infer<typeof answer>;

/** The table's address, with the metric it is read for: two series of one table are two retrievals. */
export function pxwebUrl(api: string, series: Pick<PxwebSeries, "table" | "metric">): string {
  return `${api}/${series.table.map(encodeURIComponent).join("/")}#${series.metric}`;
}

/** What each dimension is fixed to, by the office's labels: one, or the two of a share. */
const labelsOf = (s: PxwebSeries): Record<string, string[]> => ({
  ...Object.fromEntries(Object.entries(s.where).map(([dim, label]) => [dim, [label]])),
  ...(s.share ? { [s.share.dimension]: [s.share.part, s.share.whole] } : {}),
});

/** The question for one series, its labels turned into this edition's codes. */
export function pxwebQuery(meta: unknown, s: PxwebSeries) {
  const { variables } = tableMeta.parse(meta);
  const wanted = labelsOf(s);
  for (const dim of [s.time.dimension, ...Object.keys(wanted)]) {
    if (!variables.some((v) => v.code === dim)) {
      throw new Error(`${s.metric}: the table has no dimension "${dim}"`);
    }
  }
  const query = variables.flatMap((v) => {
    if (v.code === s.time.dimension) {
      return [{ code: v.code, selection: { filter: "all", values: ["*"] } }];
    }
    const labels = wanted[v.code];
    if (!labels) {
      if (v.elimination) return [];
      throw new Error(`${s.metric}: the source does not say which "${v.code}" is read`);
    }
    const values = labels.map((label) => {
      const at = v.valueTexts.flatMap((text, i) => (text.trim() === label ? [i] : []));
      if (at.length !== 1) {
        throw new Error(`${s.metric}: "${v.code}" has ${at.length} values called "${label}"`);
      }
      return v.values[at[0]!]!;
    });
    return [{ code: v.code, selection: { filter: "item", values } }];
  });
  return { query, response: { format: "json-stat" } };
}

/** Each cell, with the label of every dimension it stands for. */
function cellsOf(dataset: Answer["response"]["dataset"]) {
  const { id, size } = dataset.dimension;
  const labels = id.map((dim) => {
    const { index, label } = dimension.parse(dataset.dimension[dim]).category;
    const byPosition: string[] = [];
    for (const [code, i] of Object.entries(index)) byPosition[i] = (label[code] ?? "").trim();
    return byPosition;
  });
  const cells = size.reduce((n, s) => n * s, 1);
  if (cells !== dataset.value.length) {
    throw new Error(`the answer holds ${dataset.value.length} cells, its dimensions ${cells}`);
  }
  return dataset.value.map((value, key) => {
    let rest = key;
    const at: Record<string, string> = {};
    for (let d = id.length - 1; d >= 0; d--) {
      at[id[d]!] = labels[d]![rest % size[d]!]!;
      rest = Math.floor(rest / size[d]!);
    }
    return { at, value };
  });
}

/** The year a period's label names, and whether the office marks the figure provisional. */
export function periodOf(
  text: string,
  written: keyof typeof PERIODS,
): { year: number; quality: FactQuality } {
  const label = text.trim();
  const year = PERIODS[written].exec(label.replace(PROVISIONAL, ""))?.[1];
  if (!year) throw new Error(`"${label}" does not name a year as the source says it is written`);
  return { year: Number(year), quality: PROVISIONAL.test(label) ? "provisional" : "normal" };
}

export const pxwebAdapter: Adapter<Answer, PxwebOptions> = {
  key: "pxweb",
  version: "1",
  independentRetrievals: true,
  decode: decodeJsonEnvelope,
  schema: answer,
  options: pxwebOptions,
  retrievals: async (options, _today, probe) => {
    const requests = [];
    for (const [i, s] of options.series.entries()) {
      if (i > 0) await new Promise((resolve) => setTimeout(resolve, options.paceMs));
      const url = pxwebUrl(options.api, s);
      requests.push({ url, body: pxwebQuery(await probe({ url }), s) });
    }
    return requests;
  },
  map: (parsed, { pack, options, skip }) => {
    if (!pack) throw new Error("figures belong to a pack's places; the source names none");
    const s = options.series.find((x) => pxwebUrl(options.api, x) === parsed.request.url);
    if (!s) throw new Error(`${parsed.request.url} is not in the source's options`);
    const wanted = labelsOf(s);
    const years = new Map<number, { quality: FactQuality; values: Map<string, number | null> }>();
    for (const { at, value } of cellsOf(parsed.response.dataset)) {
      for (const [dim, labels] of Object.entries(wanted)) {
        if (!labels.includes(at[dim] ?? "")) {
          throw new Error(`${s.metric}: "${at[dim]}" was answered for "${dim}", not ${labels}`);
        }
      }
      const { year, quality } = periodOf(at[s.time.dimension] ?? "", s.time.written);
      if ((s.fromYear && year < s.fromYear) || (s.toYear && year > s.toYear)) continue;
      const own = years.get(year) ?? { quality, values: new Map<string, number | null>() };
      const part = s.share ? at[s.share.dimension]! : "";
      if (own.values.has(part)) throw new Error(`${s.metric}: ${year} was answered twice`);
      own.values.set(part, value);
      years.set(year, own);
    }
    if (years.size === 0) throw new Error(`${s.metric}: the table answered no year`);
    const facts: BatchFactInput[] = [];
    for (const [year, { quality, values }] of years) {
      const value = values.get(s.share?.part ?? "") ?? null;
      const whole = s.share ? (values.get(s.share.whole) ?? null) : 1;
      if (value === null || whole === null || whole === 0) {
        skip(`${s.metric} ${year}`, "the office publishes no value for this year");
        continue;
      }
      facts.push({
        jurisdiction: options.place,
        metricKey: s.metric,
        variant: null,
        validFrom: `${year}-01-01`,
        validTo: `${year + 1}-01-01`,
        value: value / whole / s.divideBy,
        quality,
        publisherFlag: quality === "provisional" ? "p" : null,
      });
    }
    return { pack: pack.key, jurisdictions: [], facts };
  },
};
