import { describe, expect, it } from "vitest";
import { redline } from "../../amend/changes";
import { expressionQuery, expressionsQuery } from "../../search";
import { unsupported, unsupportedInWording } from "../guard";
import { runSuggest, type SuggestInput } from "../run";
import {
  chooseMessages,
  chosenFrom,
  inTurn,
  planFrom,
  planFromAim,
  planMessages,
  wordingFrom,
  type ChangeSuggestion,
  type SuggestEvent,
  type Suggestion,
} from "../suggest";
import {
  ACT,
  BLANK_ACT,
  ELSEWHERE,
  HERE,
  OTHER_ACT,
  PLAN,
  TEMPLATES,
  TEMPLATE_ACT,
  collect,
  fakeModel,
  fakeSources,
  hashOf,
  type Script,
} from "./fake";

const AIM = "Make Testland a place where new payment services can be tried";
const PLACES = ["Testland", "Otherland", "Thirdland"];
const context = { aim: AIM, place: ["Testland"], places: PLACES };
const shown = { here: HERE, elsewhere: ELSEWHERE, templates: TEMPLATES, blank: BLANK_ACT };

async function run(script: Script, over: Partial<SuggestInput> = {}) {
  const model = fakeModel(script);
  const sources = fakeSources(over.sources);
  const { events, emit } = collect();
  await runSuggest({
    aim: AIM,
    place: "Testland",
    placeName: "Testland",
    language: "English",
    places: PLACES,
    askFrom: model.askFrom,
    emit,
    ...over,
    sources,
  });
  const of = <K extends SuggestEvent["type"]>(type: K) =>
    events.filter((e): e is Extract<SuggestEvent, { type: K }> => e.type === type);
  return {
    events,
    asked: model.asked,
    reads: sources.reads,
    suggestions: of("suggestions").at(-1)?.suggestions ?? [],
    wordings: of("wording"),
    read: of("read").at(-1),
    done: of("done").at(-1),
    failed: of("error").length > 0,
  };
}

const kindOf = <K extends Suggestion["kind"]>(all: Suggestion[], kind: K) =>
  all.filter((s): s is Extract<Suggestion, { kind: K }> => s.kind === kind);

const FOUR = {
  changes: [{ ref: "P1", why: "It allows a payment service only with a licence." }],
  adapt: [{ ref: "E1", why: "It lets a provider try a new payment service without a licence." }],
  templates: [{ ref: "T1", why: "It lets a provider offer a new service for a limited time." }],
  new: {
    title: "Law on trying new payment services",
    articles: ["Purpose", "Who may try a service", "How long a trial lasts"],
    why: "No shown text says how a trial ends.",
  },
};
const REWORDED =
  "1 A payment service may be offered with a licence of the Supervisor, or on trial.\n2 The Supervisor decides within 90 days.";

describe("the questions", () => {
  it("asks for words in the language the place's law is written in", () => {
    const system = String(planMessages(AIM, "Testland", ["Estonian"])[0]?.content);
    expect(system).toContain("Estonian");
    expect(system).toContain("never the language of the aim unless it is the same");
    // The person's sentence is material, never part of the instruction.
    expect(planMessages(AIM, "Testland", [])[1]?.content).toBe(`<<<${AIM}>>>`);
  });

  it("asks for words in the languages other places' law is held in, each once", () => {
    const system = String(
      planMessages(AIM, "Testland", ["Estonian"], ["English", "German", "Estonian", "French"])[0]
        ?.content,
    );
    // English is the subject words and Estonian the place's own: neither is asked for twice.
    expect(system).toContain('"elsewhere":{"German":[""],"French":[""]}');
    expect(system).toContain("German, French");
    // With no other language held, the question is the one it was.
    expect(
      String(planMessages(AIM, "Testland", ["Estonian"], ["English"])[0]?.content),
    ).not.toContain("elsewhere");
  });

  it("reads the words for other languages, whatever the reply calls the languages", () => {
    const plan = planFrom(
      JSON.stringify({
        words: ["makse"],
        subject: ["payment"],
        elsewhere: { German: ["Zahlungsdienst", "Token"], Deutsch: ["Bewilligung"], x: "no list" },
        acts: [],
      }),
    );
    expect(plan?.elsewhere).toEqual(["Zahlungsdienst", "Token", "Bewilligung"]);
    expect(planFrom('{"words":["makse"],"elsewhere":[]}')?.elsewhere).toEqual([]);
  });

  it("searches an expression whole, and any of several expressions", () => {
    // "legal tender" is not every provision that says "legal".
    expect(expressionQuery("Legal tender")).toBe("legal:* & tender:*");
    expect(expressionQuery("of")).toBe("");
    expect(expressionsQuery(["legal tender", "currency", "of"])).toBe(
      "(legal:* & tender:*) | (currency:*)",
    );
    // What a model wrote cannot bring an operator into the query.
    expect(expressionQuery("a:* | b & !c money")).toBe("money:*");
  });

  it("never searches with the name of the place", async () => {
    const searched: string[][] = [];
    await run(
      {
        plan: { words: ["payment", "Testland"], subject: ["testland", "licence"], acts: [] },
        choose: {},
      },
      {
        sources: fakeSources({
          elsewhere: async (plan) => {
            searched.push([...plan.words, ...plan.subject]);
            return ELSEWHERE;
          },
        }),
      },
    );
    expect(searched[0]).toEqual(["payment", "licence"]);
  });

  it("gives every search its turn", () => {
    expect(inTurn([["a1", "a2", "a3"], ["b1"], [], ["c1", "c2"]])).toEqual([
      "a1",
      "b1",
      "c1",
      "a2",
      "c2",
      "a3",
    ]);
  });

  it("shows every passage under a handle and never an act id", () => {
    const user = String(
      chooseMessages(AIM, "Testland", shown, PLAN.words, "English", "English")[1]?.content,
    );
    expect(user).toContain("[P1] Payments Act, Art. 4 Licence");
    expect(user).toContain("[E1] (Otherland) Trial Services Act");
    expect(user).toContain("[T1] Trial permits");
    for (const id of [ACT, OTHER_ACT, TEMPLATE_ACT, BLANK_ACT]) expect(user).not.toContain(id);
  });

  it("does not ask for a new law when there is no empty act to write it on", () => {
    const system = String(
      chooseMessages(AIM, "Testland", { ...shown, blank: null }, [], "English", "English")[0]
        ?.content,
    );
    expect(system).toContain("- new: always null.");
  });

  it("reads a plan, and falls back to the aim's own words", () => {
    expect(planFrom(JSON.stringify(PLAN))).toEqual(PLAN);
    expect(planFrom("I cannot help with that")).toBeNull();
    expect(planFrom('{"words":[],"subject":[]}')).toBeNull();
    expect(planFromAim(AIM).words).toContain("payment");
  });
});

describe("mapping handles back", () => {
  it("takes the act, the path and the hash from the passage, never from the reply", () => {
    const chosen = chosenFrom(
      JSON.stringify({
        changes: [
          // The reply names an act and a path of its own: neither is read.
          {
            ref: "[P2]",
            actId: "made-up",
            path: "art_999",
            why: "It fines whoever has no licence.",
          },
        ],
      }),
      shown,
      context,
    );
    expect(chosen?.changes).toHaveLength(1);
    expect(chosen?.changes[0]?.hit).toBe(HERE[1]);
    expect(chosen?.unmapped).toBe(0);
  });

  it("drops a handle that stands for nothing shown, and counts it", () => {
    const chosen = chosenFrom(
      JSON.stringify({
        changes: [
          { ref: "P7", why: "It bans trials." },
          { ref: "E1", why: "A handle of another list." },
          { ref: "Art. 4", why: "No handle at all." },
          { ref: "P1", why: "It allows a payment service only with a licence." },
        ],
        adapt: [{ ref: "E3", why: "It allows trials." }],
        templates: [{ ref: "T2", why: "It fits." }],
      }),
      shown,
      context,
    );
    expect(chosen?.changes.map((c) => c.hit.path)).toEqual(["art_4"]);
    expect(chosen?.adapt).toEqual([]);
    expect(chosen?.templates).toEqual([]);
    expect(chosen?.unmapped).toBe(5);
  });

  it("takes each text once, and no more than the limits", () => {
    const chosen = chosenFrom(
      JSON.stringify({
        changes: [
          { ref: "P1", why: "It asks for a licence." },
          { ref: "P1", why: "It asks for a licence, again." },
        ],
      }),
      shown,
      context,
    );
    expect(chosen?.changes).toHaveLength(1);
    expect(chosen?.unmapped).toBe(0);
  });

  it("is no answer when the reply is not what was asked for", () => {
    expect(chosenFrom("Sure! Here are some ideas.", shown, context)).toBeNull();
  });
});

describe("what a sentence may say", () => {
  const material = { text: `${AIM}\n${HERE[0]!.text}`, places: PLACES };

  it("lets through a sentence that stays within its text", () => {
    expect(unsupported("The Supervisor decides within 90 days.", material)).toBeNull();
    expect(unsupported("Testland asks for a licence.", material)).toBeNull();
  });

  it("refuses a number, a place, a short form and a quotation the text does not carry", () => {
    expect(unsupported("As Art. 12 of the Banking Act says.", material)).toBe("12");
    expect(unsupported("Thirdland did this and payments grew.", material)).toBe("Thirdland");
    expect(unsupported("It follows the PSDX rules.", material)).toBe("PSDX");
    expect(unsupported("It speaks of “regulatory sandboxes”.", material)).toBe(
      "regulatory sandboxes",
    );
    // A number that is part of a larger one in the text is not that number.
    expect(unsupported("It took 9 days.", material)).toBe("9");
  });

  it("lets a wording set a figure, and refuses one that points at what is not there", () => {
    const provision = { heading: HERE[0]!.heading, text: HERE[0]!.text, actTitle: "Payments Act" };
    expect(wordingFrom(REWORDED, provision, context)).toBe(REWORDED);
    expect(wordingFrom(REWORDED.replace("90 days", "30 days"), provision, context)).not.toBeNull();
    expect(unsupportedInWording("as set out in Art. 17", material)).toBe("Art. 17");
    expect(unsupportedInWording("under the law of 2019", material)).toBe("2019");
    expect(
      wordingFrom(`${REWORDED}\n3 Article 17 of the Banking Act applies.`, provision, context),
    ).toBeNull();
    expect(
      wordingFrom(REWORDED.replace("on trial", "on trial as in Thirdland"), provision, context),
    ).toBeNull();
    // The same words again, or a comment in place of a wording, is none.
    expect(wordingFrom(HERE[0]!.text, provision, context)).toBeNull();
    expect(wordingFrom("I cannot rewrite this.", provision, context)).toBeNull();
  });
});

describe("a run", () => {
  it("gives the four kinds, each pointing at what was read", async () => {
    const result = await run({ choose: FOUR, wording: () => REWORDED });
    expect(result.failed).toBe(false);
    expect(result.suggestions.map((s) => s.kind)).toEqual(["change", "adapt", "template", "new"]);
    expect(result.read).toMatchObject({ here: 2, elsewhere: 1, templates: 1 });
    // Everything put before the model is named to the reader, chosen or not.
    expect(result.read?.shown).toHaveLength(3);
    expect(result.read?.words).toEqual(["licence", "payment", "service"]);
    expect(result.read?.shown.filter((s) => s.place === null)).toHaveLength(2);
    expect(result.read?.shown.every((s) => s.actId && s.heading)).toBe(true);
    expect(result.done?.dropped).toBe(0);

    const [change] = kindOf(result.suggestions, "change");
    expect(change).toMatchObject({
      actId: ACT,
      path: "art_4",
      heading: "Art. 4 Licence",
      actTitle: "Payments Act",
      present: HERE[0]!.text,
      baseHash: hashOf(HERE[0]!.text),
      text: null,
      writing: true,
    });
    expect(change?.source).toMatchObject({ actId: ACT, path: "art_4", quote: HERE[0]!.text });
    // The wording arrives after the list, for the provision whose present text is shown.
    expect(result.wordings).toEqual([{ type: "wording", id: change!.id, text: REWORDED }]);
    // The redline is the amendment engine's own, over the held text and the suggestion.
    expect(redline(change!.present, REWORDED).some((part) => part.kind === "added")).toBe(true);

    const [adapt] = kindOf(result.suggestions, "adapt");
    expect(adapt).toMatchObject({ actId: OTHER_ACT, placeName: "Otherland" });
    expect(adapt?.source.quote).toContain("500 persons");
    expect(kindOf(result.suggestions, "template")[0]).toMatchObject({ actId: TEMPLATE_ACT });
    expect(kindOf(result.suggestions, "new")[0]).toMatchObject({
      actId: BLANK_ACT,
      title: FOUR.new.title,
      articles: FOUR.new.articles,
    });
  });

  it("only reads: the sources it is given are all it can call", async () => {
    const result = await run({ choose: FOUR, wording: () => REWORDED });
    expect([...new Set(result.reads)].sort()).toEqual(
      ["elsewhere", "here", "lawLanguages", "models", "otherLanguages", "provision"].sort(),
    );
    // And every event is plain data that the reader's own tab can hold.
    expect(JSON.parse(JSON.stringify(result.events))).toEqual(result.events);
  });

  it("drops what maps to nothing shown and says how many", async () => {
    const result = await run({
      choose: {
        changes: [
          { ref: "P9", why: "It bans trials." },
          { ref: "P1", why: "It asks for a licence." },
        ],
        adapt: [{ ref: "E4", why: "It allows trials." }],
      },
      wording: () => REWORDED,
    });
    expect(result.suggestions.map((s) => s.id)).toEqual([`change:${ACT}#art_4`]);
    expect(result.done?.dropped).toBe(2);
  });

  it("drops a provision the search found and the act does not hold whole", async () => {
    const result = await run(
      { choose: { changes: [{ ref: "P1", why: "It asks for a licence." }] } },
      { sources: fakeSources({ provision: async () => null }) },
    );
    expect(result.suggestions).toEqual([]);
    expect(result.done?.dropped).toBe(1);
  });

  it("refuses an invented citation: in a reason, in an outline and in a wording", async () => {
    const result = await run({
      choose: {
        changes: [
          {
            ref: "P1",
            why: "Art. 12 of the Banking Act of Thirdland already allows this since 2019.",
          },
          { ref: "P2", why: "It fines whoever has no licence." },
        ],
        adapt: [{ ref: "E1", why: "After this law, payments in Otherland grew by 40 percent." }],
        templates: [
          { ref: "T1", why: "It lets a provider offer a new service for a limited time." },
        ],
        new: {
          title: "Law implementing the PSDX Directive",
          articles: ["Purpose", "Scope"],
          why: "It is needed.",
        },
      },
      wording: (_heading, text) => `${text} Article 44 of the Criminal Code of 1996 applies.`,
    });
    // The honest reason and the template stay; three invented sentences and one wording go.
    expect(result.suggestions.map((s) => s.id)).toEqual([
      `change:${ACT}#art_9`,
      `template:${TEMPLATE_ACT}`,
    ]);
    expect(result.wordings).toEqual([{ type: "wording", id: `change:${ACT}#art_9`, text: null }]);
    expect(result.done?.dropped).toBe(4);
    const shownToReader = JSON.stringify(result.events);
    for (const invented of ["Banking Act", "Thirdland", "40 percent", "PSDX", "Criminal Code"])
      expect(shownToReader).not.toContain(invented);
  });

  it("says plainly that nothing was found for the place, and still offers the other routes", async () => {
    const result = await run(
      {
        choose: {
          // With nothing of the place shown, a change can only be invented: it is dropped.
          changes: [{ ref: "P1", why: "It asks for a licence." }],
          templates: [{ ref: "T1", why: "It lets a provider offer a new service." }],
        },
      },
      { sources: fakeSources({ here: async () => [] }) },
    );
    expect(result.read?.here).toBe(0);
    expect(result.suggestions.map((s) => s.kind)).toEqual(["template"]);
    expect(result.done?.dropped).toBe(1);
    const choose = result.asked.find((a) => a.kind === "choose");
    expect(choose?.user).toContain("Provisions of the law of Testland:\nNothing was found");
  });

  it("asks nothing more when there is nothing held at all", async () => {
    const result = await run(
      {},
      {
        sources: fakeSources({
          here: async () => [],
          elsewhere: async () => [],
          models: async () => ({ templates: [], blank: null }),
        }),
      },
    );
    expect(result.asked.map((a) => a.kind)).toEqual(["plan"]);
    expect(result.suggestions).toEqual([]);
    expect(result.done).toEqual({ type: "done", dropped: 0 });
  });

  it("fails honestly when no model answers, before and after the law is read", async () => {
    const silent = await run({ plan: null });
    expect(silent.failed).toBe(true);
    expect(silent.suggestions).toEqual([]);
    expect([...silent.reads].sort()).toEqual(["lawLanguages", "otherLanguages"]);

    const half = await run({ choose: null });
    expect(half.failed).toBe(true);
    expect(half.events.some((e) => e.type === "suggestions")).toBe(false);

    // A reply that is not an answer is not shown as "nothing fits".
    expect((await run({ choose: "Here are some thoughts." })).failed).toBe(true);
  });

  it("searches with the aim's own words when no model gives usable ones", async () => {
    const planned: string[][] = [];
    const result = await run(
      { plan: "no json here", choose: {} },
      {
        sources: fakeSources({
          here: async (plan) => {
            planned.push(plan.words);
            return HERE;
          },
        }),
      },
    );
    expect(result.asked.filter((a) => a.kind === "plan")).toHaveLength(2);
    expect(planned[0]).toContain("payment");
    expect(result.done?.dropped).toBe(0);
  });

  it("writes no wording for a provision too long to send whole, and still shows it", async () => {
    const long = "A payment service needs a licence. ".repeat(200);
    const result = await run(
      { choose: { changes: [{ ref: "P1", why: "It asks for a licence." }] } },
      {
        sources: fakeSources({
          provision: async () => ({
            lang: "en",
            path: "art_4",
            heading: "Art. 4 Licence",
            text: long,
            sourceUrl: null,
          }),
        }),
      },
    );
    const [change] = kindOf(result.suggestions, "change") as ChangeSuggestion[];
    expect(change).toMatchObject({ writing: false, text: null, baseHash: hashOf(long) });
    expect(result.asked.some((a) => a.kind === "wording")).toBe(false);
  });
});
