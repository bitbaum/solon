/**
 * Places two states each hold to be theirs, where both are places here: a
 * person there lives under one state's law in fact and another's in its own
 * eyes, and may choose which to ask. Who controls a place is stated as a fact,
 * not a judgement (see contested.ts, whose page sets both texts side by side).
 */
interface Side {
  path: string;
  /** ISO 3166-1 alpha-2. */
  state: string;
}
const CLAIMED_TWICE: readonly { controls: Side; claims: Side; contest: string }[] = [
  {
    controls: { path: "russia/respublika-krym", state: "RU" },
    claims: { path: "ukraine/avtonomna-respublika-krym", state: "UA" },
    contest: "crimea",
  },
  {
    controls: { path: "russia/sevastopol", state: "RU" },
    claims: { path: "ukraine/sevastopol", state: "UA" },
    contest: "crimea",
  },
];

/** The other state's side of a place, when it has one. */
export function otherSide(path: string) {
  const inside = (side: Side) => path === side.path || path.startsWith(`${side.path}/`);
  for (const { controls, claims, contest } of CLAIMED_TWICE) {
    if (inside(controls)) return { controls, claims, contest, other: claims };
    if (inside(claims)) return { controls, claims, contest, other: controls };
  }
  return null;
}
