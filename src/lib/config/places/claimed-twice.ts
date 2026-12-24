/**
 * Places more than one state holds to be theirs: a person there may live under
 * several laws at once, and may choose which to ask. Where one state plainly
 * controls the place and another claims it, that is said as a fact, not a
 * judgement; where rule is shared or divided, only that it is. Who governs
 * what, in each side's own words, is the contested place's page (contested.ts).
 */
interface Side {
  /** ISO 3166-1 alpha-2. */
  state: string;
  /** The places, each with all inside it, that this state's hierarchy has here. */
  paths: readonly string[];
  /** Where a reader from another side is sent: the place the sides share, or the state itself. */
  ask: string;
}
interface SharedPlace {
  /** The page that sets the sides' texts side by side: `/places/contested/<contest>`. */
  contest: string;
  sides: readonly Side[];
  /** Only where one side controls the whole place and the other claims it. */
  controls?: string;
  claims?: string;
}

const side = (state: string, ask: string, paths: readonly string[] = [ask]): Side => ({
  state,
  ask,
  paths,
});
const PALESTINIAN = "world/palestinian-territories";
const governorates = (...names: string[]) => names.map((n) => `${PALESTINIAN}/${n}-governorate`);

const SHARED: readonly SharedPlace[] = [
  {
    contest: "crimea",
    controls: "RU",
    claims: "UA",
    sides: [side("RU", "russia/respublika-krym"), side("UA", "ukraine/avtonomna-respublika-krym")],
  },
  {
    contest: "crimea",
    controls: "RU",
    claims: "UA",
    sides: [side("RU", "russia/sevastopol"), side("UA", "ukraine/sevastopol")],
  },
  {
    contest: "west-bank",
    sides: [
      side("IL", "israel/judea-and-samaria-area"),
      side(
        "PS",
        PALESTINIAN,
        governorates(
          "bethlehem",
          "hebron",
          "jenin",
          "jericho",
          "nablus",
          "qalqilya",
          "ramallah-and-al-bireh",
          "salfit",
          "tubas",
          "tulkarm",
        ),
      ),
    ],
  },
  {
    contest: "east-jerusalem",
    sides: [
      side("IL", "israel/jerusalem-district/jerusalem"),
      side("PS", `${PALESTINIAN}/quds-governorate`),
    ],
  },
  {
    contest: "gaza-strip",
    sides: [
      side(
        "PS",
        PALESTINIAN,
        governorates("north-gaza", "gaza", "deir-al-balah", "khan-yunis", "rafah"),
      ),
    ],
  },
];

/** The place as one that several hold to be theirs, and the other states it can be asked under. */
export function sharedPlace(path: string) {
  for (const { sides, ...shared } of SHARED) {
    const own = sides.find((s) => s.paths.some((p) => path === p || path.startsWith(`${p}/`)));
    if (own) return { ...shared, others: sides.filter((s) => s !== own) };
  }
  return null;
}
