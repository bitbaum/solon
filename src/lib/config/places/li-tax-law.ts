/**
 * What Liechtenstein's Tax Act itself says of the rates the tax model uses, copied from the text in
 * force (version of 1 July 2026, read 2026-12-27) so the model can be held to it: art. 19 para. 1
 * writes the tax on an income x as `rate · x − less`, from each amount on. The model stores each
 * piece as a step instead; `li-tax-law.test.ts` works both out and compares. `statistics:verify`
 * reads the act again every week and fails when it stops saying this, as it does when the tariff
 * is next indexed (art. 20).
 */
export interface TariffPiece {
  /** The income from which the piece applies, in francs. */
  from: number;
  rate: number;
  less: number;
}

const piece = (from: number, rate: number, less: number): TariffPiece => ({ from, rate, less });

export const LI_TAX_LAW = {
  /** Art. 19 para. 1 a: everyone not named below. */
  single: [
    piece(15_856, 0.01, 159),
    piece(21_141, 0.03, 581),
    piece(42_281, 0.04, 1_004),
    piece(73_991, 0.05, 1_744),
    piece(105_701, 0.06, 2_801),
    piece(137_411, 0.065, 3_488),
    piece(169_121, 0.07, 4_334),
    piece(211_401, 0.08, 6_448),
  ],
  /** Art. 19 para. 1 c: spouses taxed together. */
  married: [
    piece(31_711, 0.01, 317),
    piece(42_281, 0.03, 1_163),
    piece(84_561, 0.04, 2_008),
    piece(147_981, 0.05, 3_488),
    piece(211_401, 0.06, 5_602),
    piece(274_821, 0.065, 6_976),
    piece(338_241, 0.07, 8_667),
    piece(422_801, 0.08, 12_895),
  ],
  /** Art. 5 para. 1: the yield assumed on wealth. */
  wealthYield: 0.04,
  /** Art. 75 para. 3: a commune's surcharge, as a share of the country's tax. */
  communalSurcharge: { min: 1.5, max: 2.5 },
  evidence: [
    {
      publisher: "Fürstentum Liechtenstein: Steuergesetz (SteG, LR 640.0), art. 5, 19 and 75",
      url: "https://www.gesetze.li/konso/pdf/2010340000",
      read: "2026-12-27",
      expect: [
        "von 15 856 Franken bis 21 140 Franken",
        "von 211 401 Franken oder mehr",
        "von 422 801 Franken oder mehr",
        "beträgt 4 %",
        "darf aber 150 %",
      ],
    },
  ],
} as const;
