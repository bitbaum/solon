/**
 * Starting to work for yourself or a company, in any country: the shape every
 * country's guide fills in. Mechanism in the page, facts in each country's file.
 *
 * Owner, 2026-12-01: "Solon would have a universal way to do it everywhere …
 * the simplest, easiest way possible from first principles", and governments
 * shown "why exactly it's not working that way". So every country is held in
 * the same shape, and what it asks of a founder (steps, offices, fees) is
 * counted the same way (`frictionOf`), so places can be compared.
 */
import type { ProvisionRef } from "@/lib/law/ask/refs";

export interface GuideLink {
  label: string;
  url: string;
}

/** A fee as the office states it; `amount` in whole units of `currency`. */
export interface GuideFee {
  amount: number;
  currency: string;
}

export interface GuideStep {
  id: string;
  /** The forms (`FormFacts.id`) this step belongs to. */
  forms: readonly string[];
  title: string;
  /** What to do and why, in two or three sentences. */
  body: string;
  /** Who does it: an office, a court, a notary, a bank. Counted for the comparison. */
  office: string;
  /** The fee as the office states it, when it states one. */
  fee?: GuideFee;
  /** A fee in words when it is not one amount ("by the notary's tariff"). */
  feeNote?: string;
  time?: string;
  /** The provisions the step rests on. */
  law: readonly ProvisionRef[];
  /** Where it is done, as the office publishes it. */
  links: readonly GuideLink[];
  /** The page the fee and time were read from. */
  source?: string;
  /** A step a case in Causius can prepare (its workflow id), when one fits. */
  causius?: string;
  /** Only for someone who is not a national (a permit): not counted in the comparison. */
  ifForeign?: true;
}

export interface FormFacts {
  id: string;
  name: string;
  /** "sole" or "company": which forms are compared across countries. */
  kind: "sole" | "company";
  capital: string;
  liability: string;
  register: string;
  law: readonly ProvisionRef[];
}

export interface CountryGuide {
  /** ISO 3166-1. */
  country: string;
  name: string;
  /** Regions whose own offices are filled in (ISO 3166-2 → how the page names it). */
  regions: Readonly<Record<string, string>>;
  forms: readonly FormFacts[];
  /** The steps in order for a region; a region not filled in gets the national steps. */
  steps(region: string | null): GuideStep[];
  /** The day the offices' pages were read. */
  readOn: string;
}

export interface Friction {
  steps: number;
  offices: number;
  /** Known fees, summed per currency. */
  fees: GuideFee[];
  /** Steps whose fee no opened page stated. */
  unknownFees: number;
}

/** What a form asks of every founder here, counted the same way everywhere. */
export function frictionOf(all: readonly GuideStep[]): Friction {
  // What everyone must do: a permit step applies only to some, and is not counted.
  const steps = all.filter((s) => !s.ifForeign);
  const fees = new Map<string, number>();
  let unknownFees = 0;
  for (const s of steps) {
    if (s.fee) fees.set(s.fee.currency, (fees.get(s.fee.currency) ?? 0) + s.fee.amount);
    else if (s.feeNote) unknownFees++;
  }
  return {
    steps: steps.length,
    offices: new Set(steps.map((s) => s.office)).size,
    fees: [...fees].map(([currency, amount]) => ({ currency, amount })),
    unknownFees,
  };
}
