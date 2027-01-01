/**
 * A model that says what a test tells it to, and held law that exists only in
 * a test. Imported by tests alone: nothing the site serves reaches this file.
 * The place and its law are made up (Testland), as in the Places fixtures.
 */
import { provisionHash } from "../../amend/changes";
import type { Completer } from "../../ask/plan";
import type { ProvisionHit } from "../../search";
import type { SuggestSources } from "../run";
import type { ElsewhereHit, SuggestEvent, TemplateShown } from "../suggest";

export const ACT = "11111111-1111-4111-8111-111111111111";
export const OTHER_ACT = "22222222-2222-4222-8222-222222222222";
export const TEMPLATE_ACT = "33333333-3333-4333-8333-333333333333";
export const BLANK_ACT = "44444444-4444-4444-8444-444444444444";

const hit = (over: Partial<ProvisionHit>): ProvisionHit => ({
  actId: ACT,
  authority: "testland",
  title: "Payments Act",
  systematicNumber: "950.1",
  path: "art_4",
  heading: "Art. 4 Licence",
  lang: "en",
  excerpt: "",
  text: "1 A payment service may be offered only with a licence of the Supervisor.\n2 The Supervisor decides within 90 days.",
  inForceFrom: "2020-01-01",
  dateBasis: "publisher",
  sourceUrl: "https://law.testland.example/950.1#art_4",
  contentSha256: "",
  rank: 1,
  ...over,
});

export const HERE: ProvisionHit[] = [
  hit({}),
  hit({
    path: "art_9",
    heading: "Art. 9 Penalty",
    text: "Whoever offers a payment service without a licence is fined.",
  }),
];

export const ELSEWHERE: ElsewhereHit[] = [
  {
    ...hit({
      actId: OTHER_ACT,
      authority: "otherland",
      title: "Trial Services Act",
      systematicNumber: null,
      path: "s_2",
      heading: "Section 2 Trial",
      text: "A provider may offer a new payment service to no more than 500 persons for 12 months without a licence.",
      sourceUrl: "https://law.otherland.example/trial#s_2",
    }),
    place: "Otherland",
    placeName: "Otherland",
  },
];

export const TEMPLATES: TemplateShown[] = [
  {
    actId: TEMPLATE_ACT,
    title: "Trial permits",
    summary: "A provider may offer a new service to a limited number of people for a limited time.",
    shown: {
      summary:
        "A provider may offer a new service to a limited number of people for a limited time.",
      author: "Written for a test.",
    },
  },
];

/** The held law of the test, with a count of every read: nothing else can be called. */
export function fakeSources(over: Partial<SuggestSources> = {}): SuggestSources & {
  reads: string[];
} {
  const reads: string[] = [];
  const read =
    <A extends unknown[], T>(name: string, answer: (...args: A) => T) =>
    async (...args: A) => {
      reads.push(name);
      return answer(...args);
    };
  return {
    reads,
    lawLanguages: read("lawLanguages", () => ["English"]),
    otherLanguages: read("otherLanguages", () => ["English", "German"]),
    here: read("here", () => HERE),
    elsewhere: read("elsewhere", () => ELSEWHERE),
    models: read("models", () => ({ templates: TEMPLATES, blank: BLANK_ACT as string | null })),
    provision: read("provision", (actId: string, path: string) => {
      const found = HERE.find((h) => h.actId === actId && h.path === path);
      return found
        ? {
            lang: found.lang,
            path: found.path,
            heading: found.heading,
            text: found.text,
            sourceUrl: found.sourceUrl,
          }
        : null;
    }),
    ...over,
  };
}

/** What the fake model answers to each of the three questions; null: nobody answers. */
export interface Script {
  plan?: unknown;
  choose?: unknown;
  /** By the provision's heading. */
  wording?: (heading: string, text: string) => string | null;
}

export const PLAN = {
  words: ["licence", "payment"],
  subject: ["payment", "service"],
  elsewhere: [] as string[],
  acts: [],
};

/** Which question a prompt asks is read from its reply format: the tests do not depend on wording. */
export function fakeModel(script: Script): {
  askFrom: (start: number) => Completer;
  asked: { kind: "plan" | "choose" | "wording"; user: string }[];
} {
  const asked: { kind: "plan" | "choose" | "wording"; user: string }[] = [];
  const say = (value: unknown) => {
    if (value === null) throw new Error("No model answered");
    return { text: typeof value === "string" ? value : JSON.stringify(value) };
  };
  return {
    asked,
    askFrom: () => async (options) => {
      const system = String(options.messages[0]?.content ?? "");
      const user = String(options.messages.at(-1)?.content ?? "");
      if (system.includes('"words"')) {
        asked.push({ kind: "plan", user });
        return say(script.plan === undefined ? PLAN : script.plan);
      }
      if (system.includes('"changes"')) {
        asked.push({ kind: "choose", user });
        return say(script.choose === undefined ? {} : script.choose);
      }
      asked.push({ kind: "wording", user });
      const heading = /Provision \((.*?)\):/.exec(user)?.[1] ?? "";
      const text = /Provision \(.*?\):\n<<<([\s\S]*)>>>$/.exec(user)?.[1] ?? "";
      return say(script.wording ? script.wording(heading, text) : null);
    },
  };
}

export const collect = () => {
  const events: SuggestEvent[] = [];
  return { events, emit: (event: SuggestEvent) => void events.push(event) };
};

export const hashOf = (text: string) => provisionHash({ text });
