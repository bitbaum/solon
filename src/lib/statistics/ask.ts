/**
 * A question across places ("Which European country spends most on its
 * government?") answered from Solon's own figures. The model does one thing:
 * it turns the words into a query (which statistic, which group of places,
 * highest or lowest). Everything the reader is told is then worked out here,
 * from the series, with each figure's source: no number comes from a model.
 */
import { LAW_AUTHORITIES } from "@/lib/config/law";
import type { Metric } from "@/lib/config/places/schema";
import { GROUP_IDS, membersOf, type GroupKind } from "@/lib/config/world/groups";
import { chartValue, latestPoint, metricPath } from "./present";
import type { PlaceSeries } from "./read";

export type Scope = { kind: "all" } | { kind: "eu" } | { kind: GroupKind; id: string };

export interface StatisticsQuery {
  metric: string;
  scope: Scope;
  order: "highest" | "lowest";
  /** How many places to name: 1 to 10. */
  count: number;
}

/** The European Union's members, as the law register lists them. */
const EU = LAW_AUTHORITIES.find((a) => a.key === "eu")?.members ?? [];

/** What the model is told it may choose from. */
export function queryPrompt(metrics: readonly { key: string; label: string }[]): string {
  return `You turn a question about statistics into a query. Reply with JSON only:
{"metric": "<key>", "scope": "all" | "eu" | "region:<id>" | "income:<id>", "order": "highest" | "lowest", "count": 1-10}

- metric: the one statistic below that best answers the question. If none fits, {"metric": null}.
${metrics.map((m) => `  ${m.key}: ${m.label}`).join("\n")}
- scope: the places asked about. "all" for the world; "eu" for the European Union; a World Bank region: ${GROUP_IDS.region.map((id) => `region:${id}`).join(", ")} (ECS is Europe & Central Asia, EAS East Asia & Pacific, LCN Latin America & Caribbean, MEA Middle East, North Africa, Afghanistan & Pakistan, NAC North America, SAS South Asia, SSF Sub-Saharan Africa); an income group: ${GROUP_IDS.income.map((id) => `income:${id}`).join(", ")}. "Europe" alone means region:ECS.
- order: "highest" unless the question asks for the least, lowest or smallest.
- count: how many places the question wants; 1 for "which country", 5 for "which countries".`;
}

/** The model's reply as a query, or null when it is not one Solon can answer. */
export function readQuery(text: string, metricKeys: ReadonlySet<string>): StatisticsQuery | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(text.slice(start, end + 1)) as Record<string, unknown>;
  } catch {
    return null;
  }
  if (typeof raw.metric !== "string" || !metricKeys.has(raw.metric)) return null;
  const s = typeof raw.scope === "string" ? raw.scope : "all";
  const [kind, id] = s.split(":");
  const scope: Scope =
    s === "eu"
      ? { kind: "eu" }
      : (kind === "region" || kind === "income") && id && GROUP_IDS[kind].includes(id)
        ? { kind, id }
        : { kind: "all" };
  const count = Math.min(10, Math.max(1, Math.round(Number(raw.count) || 1)));
  return { metric: raw.metric, scope, order: raw.order === "lowest" ? "lowest" : "highest", count };
}

/** The places in a scope, by ISO 3166-1 alpha-2; null for every place. */
export function scopeMembers(scope: Scope): ReadonlySet<string> | null {
  if (scope.kind === "all") return null;
  if (scope.kind === "eu") return new Set(EU);
  return new Set(membersOf(scope.kind, scope.id));
}

export interface AnswerRow {
  code: string;
  name: string;
  value: number;
  year: number;
  source: string;
}

export interface StatisticsAnswer {
  query: StatisticsQuery;
  rows: AnswerRow[];
  /** How many places in the scope have a figure: what "highest" is out of. */
  of: number;
  /** This statistic's page with these places chosen: the chart of the answer. */
  view: string;
}

/** The answer, from each place's latest figure: highest (or lowest) first, ties by name. */
export function answerQuery(
  metric: Metric,
  all: readonly PlaceSeries[],
  query: StatisticsQuery,
): StatisticsAnswer {
  const members = scopeMembers(query.scope);
  const rows = all.flatMap((s) => {
    if (members && !members.has(s.code)) return [];
    const p = latestPoint(s);
    return p
      ? [
          {
            code: s.code,
            name: s.name,
            value: chartValue(metric, p.value),
            year: p.year,
            source: s.source.page,
          },
        ]
      : [];
  });
  rows.sort(
    (a, b) =>
      (query.order === "highest" ? b.value - a.value : a.value - b.value) ||
      a.name.localeCompare(b.name),
  );
  const top = rows.slice(0, query.count);
  const q = new URLSearchParams();
  for (const r of top.slice(0, 5)) q.append("p", r.code);
  return { query, rows: top, of: rows.length, view: `${metricPath(metric.key)}?${q}` };
}
