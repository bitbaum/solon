import { describe, expect, it } from "vitest";
import type { CapacitySignal, OutsideDependency } from "@/lib/config/law/reform";
import type { Vocabulary } from "@/lib/law/adopt/misfits";
import { applyChanges, provisionHash, type Change, type Provision } from "@/lib/law/amend/changes";
import {
  checkBodies,
  checkCapacity,
  checkOutside,
  checkReferences,
  checkStanding,
  tally,
  type CheckedDraft,
  type HeldFigure,
} from "../checks";

const ACT: Provision[] = [
  { path: "art_1", heading: "Art. 1", text: "This act governs the harbour." },
  { path: "art_2", heading: "Art. 2", text: "The Council appoints the harbour master (Art. 3)." },
  { path: "art_3", heading: "Art. 3", text: "The harbour master serves four years." },
];
const hash = (path: string) => provisionHash(ACT.find((p) => p.path === path)!);

const draft = (changes: Change[], over: Partial<CheckedDraft> = {}): CheckedDraft => ({
  id: "d1",
  title: "A draft",
  lang: "en",
  whole: false,
  changes,
  now: ACT,
  amended: applyChanges(over.now ?? ACT, changes),
  modelVocabulary: null,
  ...over,
});

const reword = (path: string, text: string): Change => ({
  op: "replace",
  path,
  baseHash: hash(path),
  text,
});

describe("references", () => {
  it("passes when every target has its hash and every article named exists", () => {
    const result = checkReferences([
      draft([reword("art_1", "This act governs the harbour, as Art. 2 and article 3 say.")]),
    ]);
    expect(result.outcome).toBe("passed");
    expect(result.looked).toMatchObject({ drafts: 1, targets: 1, references: 2 });
  });

  it("is open for a change whose provision is gone or whose text moved", () => {
    const moved = ACT.map((p) => (p.path === "art_3" ? { ...p, text: "Six years." } : p));
    const result = checkReferences([
      draft(
        [
          reword("art_3", "The harbour master serves five years."),
          { op: "repeal", path: "art_9", baseHash: "0".repeat(64) },
        ],
        { now: moved, amended: [] },
      ),
    ]);
    expect(result.outcome).toBe("open");
    expect(result.findings).toEqual([
      { kind: "target", draft: "d1", problem: "stale_base", where: "Art. 3" },
      { kind: "target", draft: "d1", problem: "unknown_path", where: "art_9" },
    ]);
  });

  it("is open for an article the words name and the act does not have", () => {
    const result = checkReferences([
      draft([{ op: "insert", after: "art_3", heading: "Art. 4", text: "See Art. 7 and Art. 4." }]),
    ]);
    expect(result.findings).toEqual([
      {
        kind: "reference",
        draft: "d1",
        problem: "missing",
        heading: "Art. 4",
        reference: "Art. 7",
      },
    ]);
  });

  it("is open for an article the draft names and the same draft removes", () => {
    const result = checkReferences([
      draft([
        reword("art_1", "This act governs the harbour under Art. 3."),
        { op: "repeal", path: "art_3", baseHash: hash("art_3") },
      ]),
    ]);
    expect(result.findings).toEqual([
      {
        kind: "reference",
        draft: "d1",
        problem: "removed",
        heading: "Art. 1",
        reference: "Art. 3",
      },
    ]);
  });

  it("reads the forms other languages use, and a suffix", () => {
    const act: Provision[] = [
      { path: "art_13bis", heading: "Art. 13bis", text: "x" },
      { path: "s1", heading: "Статья 5", text: "y" },
    ];
    const changes: Change[] = [
      {
        op: "insert",
        after: "s1",
        heading: "Статья 6",
        text: "Согласно статье 5 и ст. 9, Artikel 13bis und § 2.",
      },
    ];
    const result = checkReferences([
      draft(changes, { now: act, amended: applyChanges(act, changes) }),
    ]);
    expect(result.findings.map((f) => (f.kind === "reference" ? f.reference : ""))).toEqual([
      "ст. 9",
      "§ 2",
    ]);
  });

  it("does not read what is unchanged, and says when an act's provisions carry no number", () => {
    // Art. 2 already says "(Art. 3)": the published text is not the draft's to answer for.
    expect(
      checkReferences([draft([{ op: "repeal", path: "art_3", baseHash: hash("art_3") }])]).outcome,
    ).toBe("passed");
    const plain: Provision[] = [{ path: "p1", heading: "Purpose", text: "x" }];
    const changes: Change[] = [
      { op: "insert", after: "p1", heading: "Scope", text: "See Art. 2." },
    ];
    const result = checkReferences([
      draft(changes, { now: plain, amended: applyChanges(plain, changes) }),
    ]);
    expect(result.outcome).toBe("passed");
    expect(result.looked).toMatchObject({ references: 0, unnumbered: 1 });
  });

  it("is open when no text of the act is held, and not checked without a draft", () => {
    expect(checkReferences([draft([], { now: null, amended: [] })]).findings[0]).toMatchObject({
      problem: "no_text",
    });
    expect(checkReferences([])).toMatchObject({ outcome: "not_checked", why: "no_drafts" });
  });
});

const HERE: Vocabulary = {
  authority: "here",
  terms: [
    { key: "assembly", kind: "institution", concept: "parliament", forms: { en: ["Assembly"] } },
    { key: "cabinet", kind: "institution", concept: "government", forms: { en: ["Cabinet"] } },
    { key: "town", kind: "place", forms: { en: ["Porttown"] } },
  ],
};
const THERE: Vocabulary = {
  authority: "there",
  terms: [
    { key: "diet", kind: "institution", concept: "parliament", forms: { en: ["Diet"] } },
    { key: "prince", kind: "office", forms: { en: ["Prince"] } },
    { key: "coin", kind: "currency", forms: { en: ["thaler*"] } },
  ],
};

describe("who applies it", () => {
  const whole = (text: string) =>
    draft([{ op: "insert", after: null, heading: "Art. 1", text }], {
      whole: true,
      now: [],
      amended: applyChanges([], [{ op: "insert", after: null, heading: "Art. 1", text }]),
      modelVocabulary: THERE,
    });

  it("passes when a whole text names a body the place has and none of another's", () => {
    const result = checkBodies([whole("The Assembly grants the permit, paid in thalers.")], HERE);
    expect(result.outcome).toBe("passed");
    expect(result.looked).toMatchObject({ checked: 1, named: 1 });
  });

  it("is open for each body of the other place still named, and for a text that names none here", () => {
    const result = checkBodies([whole("The Diet decides, and the Prince signs.")], HERE);
    expect(result.outcome).toBe("open");
    expect(result.findings).toEqual([
      { kind: "body_foreign", draft: "d1", name: "Diet", provisions: 1 },
      { kind: "body_foreign", draft: "d1", name: "Prince", provisions: 1 },
      { kind: "body_none", draft: "d1" },
    ]);
  });

  it("does not ask a change to an existing act to name a body, but reads the bodies it does name", () => {
    const quiet = checkBodies(
      [draft([reword("art_3", "The harbour master serves five years.")])],
      HERE,
    );
    expect(quiet.outcome).toBe("passed");
    const named = checkBodies(
      [draft([reword("art_2", "The Cabinet appoints the harbour master.")])],
      HERE,
    );
    expect(named.looked).toMatchObject({ named: 1 });
  });

  it("is not checked where nothing is recorded in the draft's language", () => {
    const other = draft([reword("art_3", "x")], { lang: "fr" });
    expect(checkBodies([other], HERE)).toMatchObject({ outcome: "not_checked", why: "no_words" });
    expect(checkBodies([draft([reword("art_3", "x")])], null)).toMatchObject({
      outcome: "not_checked",
    });
    expect(checkBodies([], HERE)).toMatchObject({ outcome: "not_checked", why: "no_drafts" });
  });
});

const source = { title: "A treaty", url: "https://example.org/treaty", readOn: "2026-01-01" };
const always: OutsideDependency = {
  key: "aid",
  kind: "aid",
  text: { en: "Aid." },
  sources: [source],
};
const money: OutsideDependency = {
  key: "peg",
  kind: "currency",
  text: { en: "A peg." },
  sources: [source],
  touches: { en: ["currency", "legal tender"] },
};

describe("who outside can undo it", () => {
  it("is not checked where nothing is recorded for the place", () => {
    expect(checkOutside([draft([])], undefined)).toMatchObject({
      outcome: "not_checked",
      why: "no_content",
    });
    expect(checkOutside([draft([])], []).outcome).toBe("not_checked");
  });

  it("is open for a dependency that bears on every draft, with its source", () => {
    const result = checkOutside([draft([])], [always, money]);
    expect(result.outcome).toBe("open");
    expect(result.findings).toEqual([
      { kind: "content", key: "aid", text: { en: "Aid." }, sources: [source] },
    ]);
  });

  it("is open for a narrower one only when a draft uses its words, and passed otherwise", () => {
    const quiet = draft([reword("art_3", "The harbour master serves five years.")]);
    expect(checkOutside([quiet], [money]).outcome).toBe("passed");
    const loud = draft([reword("art_1", "Harbour dues are legal tender in any currency.")]);
    expect(
      checkOutside([loud], [money]).findings.map((f) => f.kind === "content" && f.key),
    ).toEqual(["peg"]);
  });
});

const SIGNALS: CapacitySignal[] = [
  {
    key: "staff",
    label: { en: "People" },
    words: { en: ["inspector*", "office"] },
    metrics: ["m.none", "m.staff"],
  },
  { key: "courts", label: { en: "Courts" }, words: { en: ["court", "appeal*"] }, metrics: [] },
];
const figure: HeldFigure = {
  metric: "m.staff",
  name: "People employed",
  value: 1200,
  year: 2024,
  unit: null,
  publisher: "An office",
  page: "https://example.org/t1",
};

describe("capacity", () => {
  it("passes when the drafts ask for nothing on the list", () => {
    const result = checkCapacity([draft([reword("art_3", "Five years.")])], SIGNALS, new Map());
    expect(result.outcome).toBe("passed");
  });

  it("is open with the held figure beside what is asked for", () => {
    const asks = draft([reword("art_1", "Two inspectors run an office at the harbour.")]);
    const result = checkCapacity([asks], SIGNALS, new Map([["m.staff", figure]]));
    expect(result.outcome).toBe("open");
    expect(result.findings).toEqual([
      {
        kind: "figure",
        signal: "staff",
        label: { en: "People" },
        words: ["inspectors", "office"],
        drafts: ["d1"],
        figure,
      },
    ]);
  });

  it("is not checked where no held statistic measures what is asked for", () => {
    const asks = draft([reword("art_1", "A refusal may be appealed to the court.")]);
    expect(checkCapacity([asks], SIGNALS, new Map([["m.staff", figure]]))).toMatchObject({
      outcome: "not_checked",
      why: "no_figure",
      findings: [{ kind: "no_figure", signal: "courts" }],
    });
    const both = draft([reword("art_1", "An inspector, and an appeal.")]);
    expect(checkCapacity([both], SIGNALS, new Map()).outcome).toBe("not_checked");
    expect(checkCapacity([], SIGNALS, new Map())).toMatchObject({ why: "no_drafts" });
  });
});

describe("what stands in the way", () => {
  it("is no check at all for a place one authority holds", () => {
    expect(checkStanding(false, [{ key: "k", text: { en: "x" }, sources: [source] }])).toBeNull();
  });
  it("is not checked for a claimed place with nothing recorded, and open with its list", () => {
    expect(checkStanding(true, [])).toMatchObject({ outcome: "not_checked", why: "no_content" });
    const result = checkStanding(true, [{ key: "k", text: { en: "x" }, sources: [source] }]);
    expect(result).toMatchObject({ outcome: "open", findings: [{ kind: "content", key: "k" }] });
  });
});

describe("the tally", () => {
  it("counts each outcome once per check", () => {
    expect(
      tally([
        checkReferences([]),
        checkOutside([draft([])], [always]),
        checkCapacity([draft([reword("art_3", "x")])], SIGNALS, new Map()),
      ]),
    ).toEqual({ passed: 1, open: 1, not_checked: 1 });
  });
});
