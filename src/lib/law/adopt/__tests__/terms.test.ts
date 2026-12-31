/**
 * One decision for one name, on a small invented law: the words are replaced
 * wherever the name stands, inflected forms are named for checking, and two
 * names in one provision end as one change.
 */
import { describe, expect, it } from "vitest";
import { provisionHash } from "@/lib/law/amend/changes";
import { findMisfits, type DraftProvision, type Vocabulary } from "../misfits";
import { proposedPassages } from "../translation";
import {
  changesFrom,
  provisionsNaming,
  replaceTerm,
  withTermReplaced,
  workingText,
  type Decision,
} from "../terms";

const ACT: DraftProvision[] = [
  { id: "art_1", heading: "Art. 1", text: "This act governs the harbour." },
  {
    id: "art_2",
    heading: "Art. 2",
    text: "The Duke appoints the master on a proposal of the Diet.",
  },
  {
    id: "art_3",
    heading: "Art. 3",
    text: "The Diet's members hear the Dietmaster. The Diet decides.",
  },
  { id: "art_4", heading: "Art. 4", text: "What the Dukes decide is final." },
];

const model: Vocabulary = {
  authority: "model",
  terms: [
    { key: "duke", kind: "office", concept: "head_of_state", forms: { en: ["Duke*"] } },
    { key: "diet", kind: "institution", concept: "parliament", forms: { en: ["Diet*"] } },
  ],
};
const target: Vocabulary = {
  authority: "target",
  terms: [
    { key: "assembly", kind: "institution", concept: "parliament", forms: { en: ["Assembly"] } },
  ],
};
const read = { lang: "en", model, target };
const baseOf = new Map(ACT.map((p) => [p.id, p.text]));

describe("one decision for one name", () => {
  it("names the provisions that carry it", () => {
    expect(provisionsNaming({ provisions: ACT, ...read }, "diet")).toEqual(["art_2", "art_3"]);
    expect(provisionsNaming({ provisions: ACT, ...read }, "duke")).toEqual(["art_2", "art_4"]);
    expect(provisionsNaming({ provisions: ACT, ...read }, "no-such-name")).toEqual([]);
  });

  it("puts other words wherever the name stands, and nowhere else", () => {
    const edits = replaceTerm({ provisions: ACT, ...read, term: "diet", replacement: "Assembly" });
    expect(edits.map((e) => [e.id, e.replaced])).toEqual([
      ["art_2", 1],
      ["art_3", 3],
    ]);
    expect(edits[0]!.text).toBe("The Duke appoints the master on a proposal of the Assembly.");
    // The plain form was all that stood there: nothing to read again.
    expect(edits[0]!.check).toEqual([]);
  });

  it("keeps an ending or the rest of a compound, and names those words for checking", () => {
    const [, third] = replaceTerm({
      provisions: ACT,
      ...read,
      term: "diet",
      replacement: " Assembly ",
    });
    expect(third!.text).toBe(
      "The Assembly's members hear the Assemblymaster. The Assembly decides.",
    );
    expect(third!.check).toEqual(["Dietmaster"]);
    const [, dukes] = replaceTerm({
      provisions: ACT,
      ...read,
      term: "duke",
      replacement: "President",
    });
    expect(dukes!.text).toBe("What the Presidents decide is final.");
    expect(dukes!.check).toEqual(["Dukes"]);
  });

  it("changes nothing without words to put there, or without a vocabulary", () => {
    expect(replaceTerm({ provisions: ACT, ...read, term: "diet", replacement: "  " })).toEqual([]);
    expect(
      replaceTerm({
        provisions: ACT,
        lang: "en",
        model: null,
        target,
        term: "diet",
        replacement: "x",
      }),
    ).toEqual([]);
  });

  it("composes two names in one provision into one change", () => {
    let decisions: Record<string, Decision> = {};
    decisions = withTermReplaced(
      decisions,
      replaceTerm({
        provisions: workingText(ACT, decisions),
        ...read,
        term: "diet",
        replacement: "Assembly",
      }),
    );
    decisions = withTermReplaced(
      decisions,
      replaceTerm({
        provisions: workingText(ACT, decisions),
        ...read,
        term: "duke",
        replacement: "President",
      }),
    );
    expect(decisions.art_2).toEqual({
      op: "replace",
      text: "The President appoints the master on a proposal of the Assembly.",
    });
    // What was to be read again after the first name is still to be read after the second.
    expect(decisions.art_3).toMatchObject({ check: ["Dietmaster"] });
    expect(decisions.art_4).toMatchObject({ check: ["Dukes"] });

    const changes = changesFrom([], decisions, baseOf);
    const paths = changes.map((c) => (c.op === "insert" ? "" : c.path));
    expect(paths.sort()).toEqual(["art_2", "art_3", "art_4"]);
    expect(new Set(paths).size).toBe(paths.length);
    expect(changes.find((c) => c.op === "replace" && c.path === "art_2")).toEqual({
      op: "replace",
      path: "art_2",
      baseHash: provisionHash({ text: ACT[1]!.text }),
      text: "The President appoints the master on a proposal of the Assembly.",
    });
    // Nothing of the model's is named any more.
    const after = findMisfits({ provisions: workingText(ACT, decisions), ...read });
    expect(after.checked && after.byTerm).toEqual([]);
  });

  it("leaves a provision decided for removal removed, and replaces in the others", () => {
    const decisions = withTermReplaced(
      { art_2: { op: "repeal" } },
      replaceTerm({
        provisions: workingText(ACT, { art_2: { op: "repeal" } }),
        ...read,
        term: "duke",
        replacement: "President",
      }),
    );
    expect(decisions.art_2).toEqual({ op: "repeal" });
    expect(changesFrom([], decisions, baseOf).map((c) => c.op)).toEqual(["repeal", "replace"]);
  });

  it("builds the next revision from the last one's changes and the decisions", () => {
    const saved = [
      {
        op: "replace" as const,
        path: "art_1",
        baseHash: provisionHash({ text: ACT[0]!.text }),
        text: "One.",
      },
      { op: "repeal" as const, path: "art_4", baseHash: provisionHash({ text: ACT[3]!.text }) },
      { op: "insert" as const, after: "art_4", heading: "Art. 5", text: "New." },
    ];
    const changes = changesFrom(
      saved,
      {
        // Decided again: its one change takes the place of the saved one.
        art_4: { op: "replace", text: "What the Presidents decide is final." },
        // Kept: no change. The model's own words again: no change either.
        art_2: { op: "keep" },
        art_3: { op: "replace", text: ACT[2]!.text },
        // A provision the model does not have is not changed.
        art_9: { op: "repeal" },
      },
      baseOf,
    );
    expect(changes.map((c) => [c.op, c.op === "insert" ? c.after : c.path])).toEqual([
      ["replace", "art_1"],
      ["insert", "art_4"],
      ["replace", "art_4"],
    ]);
  });
});

describe("the words a draft proposes, for a reader's language", () => {
  it("are the new and reworded provisions' texts, each once; never what was removed or left alone", () => {
    const before = { path: "art_2", heading: "Art. 2", text: "Old." };
    expect(
      proposedPassages([
        { status: "unchanged", path: "art_1", heading: "Art. 1", text: "As the model has it." },
        { status: "replaced", path: "art_2", heading: "Art. 2", text: "New words.", before },
        { status: "repealed", path: "art_3", heading: "Art. 3", text: "Gone.", before },
        { status: "inserted", path: null, heading: "Art. 4", text: "Added." },
        { status: "replaced", path: "art_5", heading: "Art. 5", text: "New words.", before },
      ]),
    ).toEqual(["New words.", "Added."]);
  });
});
