/**
 * A place's flows as the moves page shows them: plain numbers by year, money
 * in the currency the reader reads, and the year and kind the address asks
 * for. Pure: the page reads the database, this decides what is shown.
 */
import { convert, type RateTable } from "@/lib/money";
import type { FlowMeasure, FlowPartner, PlaceFlows } from "./flows";
import { movesHref } from "./place-href";
import type { FlowKind } from "./vocabulary";

export interface MovesYear {
  year: number;
  in: number | null;
  out: number | null;
}

export interface MovesMeasure {
  kind: FlowKind;
  /** The currency the amounts are shown in; null for a count. */
  currency: string | null;
  /** Whether the amounts were converted from the currency the source states them in. */
  converted: boolean;
  years: MovesYear[];
}

export interface MovesPartner {
  id: string;
  name: string;
  /** The partner's own moves page. */
  href: string | null;
  values: Partial<Record<FlowKind, { in: number | null; out: number | null }>>;
}

/**
 * A measure's amounts in `wanted`, each year at the rate of the year it was
 * earned in. All years or none: where one year has no rate the measure stays
 * in the source's currency, so a chart never mixes two.
 */
export function measureIn(measure: FlowMeasure, wanted: string, rates: RateTable): MovesMeasure {
  const plain = {
    kind: measure.kind,
    currency: measure.currency,
    converted: false,
    years: measure.periods.map((p) => ({ year: p.year, in: p.in, out: p.out })),
  };
  if (!measure.currency || measure.currency === wanted) return plain;
  const from = measure.currency;
  const to = (value: number | null, year: number) =>
    value === null
      ? null
      : (convert(rates, value, from, wanted, year - measure.earnedBefore)?.amount ?? NaN);
  const years = measure.periods.map((p) => ({
    year: p.year,
    in: to(p.in, p.year),
    out: to(p.out, p.year),
  }));
  return years.some((y) => Number.isNaN(y.in) || Number.isNaN(y.out))
    ? plain
    : { kind: measure.kind, currency: wanted, converted: true, years };
}

/** The partners of one year, their amounts in the currency their measure is shown in. */
export function partnersIn(
  partners: readonly FlowPartner[],
  flows: Pick<PlaceFlows, "measures">,
  shown: readonly MovesMeasure[],
  year: number,
  rates: RateTable,
): MovesPartner[] {
  const to = (kind: FlowKind, value: number | null) => {
    const measure = flows.measures.find((m) => m.kind === kind);
    const view = shown.find((m) => m.kind === kind);
    if (value === null || !measure?.currency || !view?.converted) return value;
    return (
      convert(rates, value, measure.currency, view.currency!, year - measure.earnedBefore)
        ?.amount ?? null
    );
  };
  return partners.map((p) => ({
    id: p.id,
    name: p.name,
    href: p.path ? movesHref(p.path) : null,
    values: Object.fromEntries(
      Object.entries(p.values).map(([kind, v]) => [
        kind,
        { in: to(kind as FlowKind, v.in), out: to(kind as FlowKind, v.out) },
      ]),
    ),
  }));
}

/** The latest year a measure states both ways; its last year where it states none so. */
export const latestYear = (measure: MovesMeasure): number | null =>
  (measure.years.filter((y) => y.in !== null && y.out !== null).at(-1) ?? measure.years.at(-1))
    ?.year ?? null;

/** The kind and year to open on: what the address asks for where the place holds it, else the first kind and its latest year. */
export function chosen(
  measures: readonly MovesMeasure[],
  asked: { count?: string; year?: string },
): { kind: FlowKind; year: number } | null {
  const measure = measures.find((m) => m.kind === asked.count) ?? measures[0];
  if (!measure) return null;
  const year =
    measure.years.find((y) => String(y.year) === asked.year)?.year ?? latestYear(measure);
  return year === null ? null : { kind: measure.kind, year };
}
