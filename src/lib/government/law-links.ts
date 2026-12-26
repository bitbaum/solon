/**
 * The articles a process rests on, as links to their text on this site where
 * it holds them, else as plain references. Kept in the process: the articles
 * of a card change only when the law does.
 */
import { db } from "@/lib/db/client";
import { kept } from "@/lib/kept";
import { readRefs, type ProvisionRef } from "@/lib/law/ask/refs";

/** The short names lawyers and letters use, by number in the federal collection. */
const ACTS: Record<string, string> = {
  "141.0": "BüG",
  "142.20": "AIG",
  "142.201": "VZAE",
  "142.31": "AsylG",
  "210": "ZGB",
  "220": "OR",
  "272": "ZPO",
  "281.1": "SchKG",
  "642.11": "DBG",
  "741.51": "VZV",
  "830.1": "ATSG",
  "831.10": "AHVG",
  "831.30": "ELG",
  "832.10": "KVG",
  "834.1": "EOG",
  "836.2": "FamZG",
  "837.0": "AVIG",
};
export const refLabel = (ref: ProvisionRef): string =>
  `Art. ${ref.article} ${ACTS[ref.act] ?? `SR ${ref.act}`}`;

export interface LawLink {
  label: string;
  heading: string | null;
  href: string | null;
}

const HOUR = 3_600_000;
const readers = new Map<string, () => Promise<LawLink>>();
const readerOf = (ref: ProvisionRef) => {
  const label = refLabel(ref);
  let read = readers.get(label);
  if (!read) {
    read = kept(async () => {
      const [hit] = await readRefs(db, [ref]);
      return {
        label,
        heading: hit?.heading || null,
        href: hit ? `/law/${hit.actId}?at=${encodeURIComponent(hit.path)}#${hit.path}` : null,
      };
    }, HOUR);
    readers.set(label, read);
  }
  return read;
};

/** A card is whole without its law links, so a database that does not answer costs only them. */
export const lawLinks = (refs: readonly ProvisionRef[]): Promise<LawLink[]> =>
  Promise.all(
    refs.map((ref) =>
      readerOf(ref)().catch(() => ({ label: refLabel(ref), heading: null, href: null })),
    ),
  );
