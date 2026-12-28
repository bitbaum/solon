import { brand } from "@/lib/brand/brand";

/** Who found the errors shown, how, and on which day's text. The licence of each is met by naming it here. */
export interface FaultSource {
  key: "solon" | "solon-old" | "lean-ch-law" | "swiss-law-audit";
  name: string;
  url: string;
  licence: string;
  /** The day of the law text that was checked. */
  checkedOn: string;
}

export const FAULT_SOURCES: readonly FaultSource[] = [
  {
    key: "lean-ch-law",
    name: "swissspidy/lean-ch-law",
    url: "https://github.com/swissspidy/lean-ch-law",
    licence: "Apache-2.0",
    checkedOn: "2026-12-14",
  },
  {
    key: "swiss-law-audit",
    name: "mancap314/swiss-law-audit",
    url: "https://github.com/mancap314/swiss-law-audit",
    licence: "MIT, © 2026 mancap314",
    checkedOn: "2026-12-09",
  },
  {
    key: "solon",
    name: brand.name,
    url: "https://github.com/bitbaum/solon/tree/main/formal/law",
    licence: "",
    checkedOn: "2026-11-04",
  },
  {
    key: "solon-old",
    name: brand.name,
    url: "https://github.com/bitbaum/solon/tree/main/data/law/faults",
    licence: "",
    checkedOn: "2026-12-28",
  },
];

export const faultSource = (key: string): FaultSource | undefined =>
  FAULT_SOURCES.find((s) => s.key === key);
