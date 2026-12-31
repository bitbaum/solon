import { describe, expect, it } from "vitest";
import { applyChanges, checkChanges, provisionHash, type Provision } from "@/lib/law/amend/changes";
import { changesOf, composedFrom, readingOf, sameChanges } from "../compose";

const MODEL: Provision[] = [
  { path: "art_1", heading: "Art. 1", text: "A permit lasts [[how long: one year | two years]]." },
  { path: "art_2", heading: "Art. 2", text: "The fee is fixed by ordinance." },
];

describe("writing a draft made from a model text", () => {
  it("makes no change of an untouched text", () => {
    expect(changesOf(composedFrom(applyChanges(MODEL, [])))).toEqual([]);
  });

  it("turns a reworded, a removed and an added provision into the three operations", () => {
    const draft = composedFrom(applyChanges(MODEL, []));
    draft[0] = { ...draft[0]!, text: "A permit lasts two years." };
    draft[1] = { ...draft[1]!, removed: true };
    draft.push({ key: "n", path: null, heading: "Art. 3", base: null, text: " It ends in 2030. " });
    const changes = changesOf(draft);
    expect(changes).toEqual([
      {
        op: "replace",
        path: "art_1",
        baseHash: provisionHash(MODEL[0]!),
        text: "A permit lasts two years.",
      },
      { op: "repeal", path: "art_2", baseHash: provisionHash(MODEL[1]!) },
      { op: "insert", after: "art_2", heading: "Art. 3", text: "It ends in 2030." },
    ]);
    expect(checkChanges(MODEL, changes)).toEqual([]);
    expect(readingOf(draft).map((p) => p.text)).toEqual([
      "A permit lasts two years.",
      " It ends in 2030. ",
    ]);
  });

  it("reads a saved revision back as it was written, and keeps the model's words to pin to", () => {
    const first = composedFrom(applyChanges(MODEL, []));
    first[0] = { ...first[0]!, text: "A permit lasts one year." };
    first.splice(1, 0, { key: "n", path: null, heading: "Art. 1a", base: null, text: "No fee." });
    const saved = changesOf(first);
    const again = composedFrom(applyChanges(MODEL, saved));
    expect(again.map((p) => [p.path, p.heading, p.text, p.base])).toEqual([
      ["art_1", "Art. 1", "A permit lasts one year.", MODEL[0]!.text],
      [null, "Art. 1a", "No fee.", null],
      ["art_2", "Art. 2", MODEL[1]!.text, MODEL[1]!.text],
    ]);
    // Writing it again says the same changes: nothing drifts from revision to revision.
    expect(changesOf(again)).toEqual(saved);
    // A stored change comes back with its fields in another order; it is the same change.
    const stored = saved.map((c) =>
      Object.fromEntries(Object.entries(c).reverse()),
    ) as typeof saved;
    expect(sameChanges(changesOf(again), stored)).toBe(true);
    expect(sameChanges(changesOf(again), stored.slice(1))).toBe(false);
    // The model's own words again are no change.
    again[0] = { ...again[0]!, text: MODEL[0]!.text };
    expect(changesOf(again)).toEqual([
      { op: "insert", after: "art_1", heading: "Art. 1a", text: "No fee." },
    ]);
  });

  it("writes a law from nothing as insertions in the order written, and drops the unfinished", () => {
    const changes = changesOf([
      { key: "a", path: null, heading: "Art. 1", base: null, text: "First." },
      { key: "b", path: null, heading: "", base: null, text: "No heading yet." },
      { key: "c", path: null, heading: "Art. 2", base: null, text: "Second." },
      { key: "d", path: null, heading: "Art. 3", base: null, text: "Gone.", removed: true },
    ]);
    expect(changes).toEqual([
      { op: "insert", after: null, heading: "Art. 1", text: "First." },
      { op: "insert", after: null, heading: "Art. 2", text: "Second." },
    ]);
    expect(applyChanges([], changes).map((p) => p.heading)).toEqual(["Art. 1", "Art. 2"]);
  });
});
