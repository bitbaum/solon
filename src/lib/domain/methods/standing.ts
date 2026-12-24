import type { BallotOption, RankedEntry } from "./types";

/**
 * What an option earned, as a fraction: a sum (`of` left out) or a mean (`of` is the
 * weight behind it). Compared in whole hundredths, because the score shown to people is
 * rounded, and two options may only be called tied when they are.
 */
export interface Earned {
  sum: number;
  of?: number;
}

const whole = (n: number) => Math.round(n * 100);

function compare(a: Earned, b: Earned): number {
  const [an, ad] = a.of === undefined ? [whole(a.sum), 100] : [whole(a.sum), whole(a.of) || 1];
  const [bn, bd] = b.of === undefined ? [whole(b.sum), 100] : [whole(b.sum), whole(b.of) || 1];
  return an * bd - bn * ad;
}

/**
 * The options, best first, and every option that shares first place. One leader is a
 * winner; several are a tie, which no listing order may settle. Nothing earned, no leader.
 */
export function standings(
  options: BallotOption[],
  earned: (key: string) => Earned,
  shown: (earned: Earned) => Pick<RankedEntry, "score" | "percent">,
): { ranked: RankedEntry[]; leaders: string[] } {
  const rows = options
    .map((o) => ({ option: o, earned: earned(o.key) }))
    .sort((a, b) => compare(b.earned, a.earned));
  return {
    ranked: rows.map(({ option, earned: e }) => ({
      key: option.key,
      label: option.label,
      ...shown(e),
    })),
    leaders: rows
      .filter((r) => whole(r.earned.sum) > 0 && compare(r.earned, rows[0].earned) === 0)
      .map((r) => r.option.key),
  };
}
