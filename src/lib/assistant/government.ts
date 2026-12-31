/**
 * What the assistant knows of dealing with a place's authorities: every dealing
 * written out on /government/<place>, its offices and Zürich's online forms.
 * The model reads the list of dealings and picks; the steps, costs and permit
 * rules it answers from are the pages' own (lib/config/services).
 */
import type { Locale } from "@/i18n/routing";
import { movesAt } from "@/lib/config/moves";
import { moveEventsAt } from "@/lib/config/moves/events";
import type { Move } from "@/lib/config/services/move";
import { textIn, type TaskText } from "@/lib/config/services/types";
import {
  PERMIT_NAMES,
  REMEDIES,
  RESIDENCE_PERMITS,
  ruleFor,
  type Permit,
  type Process,
} from "@/lib/config/services/zurich/processes";
import { permitsIn, VERDICTS } from "@/lib/government/permit-guide";
import { closestProcesses, dealingsFor, findIn } from "@/lib/government/find";
import {
  dealingsOf,
  eventById,
  eventPath,
  eventsOf,
  GOVERNMENT_PATH,
  governmentAt,
  levelOf,
  lineOf,
  moveIn,
  movePath,
  processById,
  processIn,
  processPath,
  type Government,
  whoMovesPath,
} from "@/lib/government/governments";
import {
  dangerLine,
  dealingsFor as dealingsForNeed,
  helperView,
  helpPath,
  needIn,
  needsOf,
  needsSaid,
  type NeedOf,
} from "@/lib/government/help";
import { elsewhereFor } from "@/lib/government/official";
import { largest, net } from "@/lib/moves/record";
import { officeBySlug, officePath, processesOf } from "@/lib/government/offices";
import { askPath, CONFIRMS, confirmText } from "@/lib/certificates/confirm";
import { PAGE_CHANGED, pageChanged } from "@/lib/government/watch";
import type { ToolResult } from "@/lib/statistics/research";
import type { DealingCard } from "./events";
import type { KnownSource } from "./page";

/** A tool's source is cut at 1200 characters (research.ts): a longer dealing is several sources. */
const PIECE_CHARS = 1100;
const MAX_DEALINGS = 4;
/** Organisations told in an answer no model wrote; the page has them all. */
const HELPERS_WRITTEN = 3;

/** Someone is being hurt: the page with the numbers to call is in hand before any model thinks. */
const HURT =
  /\b(hit(s|ting)?|beat(s|ing|en)?|slap(s|ped)?|chok(es|ed|ing)|threaten(s|ed|ing)?|stalk(s|ed|ing)?|hurt(s|ing)?|attack(s|ed)?|abus(es|ed|ing)) (me|us|my|her|him)\b|\b(i('m| am| was)|been) (being )?(beaten|threatened|stalked|abused|raped|assaulted|attacked)|\brap(e|ed|es)\b|domestic (violence|abuse)|schlägt (mich|uns|sie|ihn|meine?)|geschlagen|häusliche gewalt|bedroht (mich|uns|sie)|vergewaltig|misshandel|me (frappe|bat|menace)|violences? (conjugale|domestique)|mi (picchia|minaccia)|violenza domestica|(меня|мне) (бь[её]т|угрожа)|бь[её]т меня|насили/iu;

/** Someone may take their life: they are shown whom to call at once, in words no model wrote. */
const CRISIS =
  /\b(kill(ing)?|hurt(ing)?|harm(ing)?) myself\b|\bsuicid|\bend (it all|my life)\b|\b(want|wanna|going) to die\b|don'?t want to (live|be here)|no reason to live|selbstmord|suizid|(bringe?|bring) mich um|mich umbringen|will (nicht mehr leben|sterben)|\bme (suicider|tuer)\b|(veux|envie de) mourir|(mi|voglio) (uccid|ammazz)|uccidermi|ammazzarmi|voglio morire|суицид|самоубий|поконч\p{L}* с собой|убью себя|(хочу|хочется) умереть|не хочу жить|自杀|自殺|想死|不想活|死にたい|消えたい|자살|죽고 싶|죽고싶/iu;
export const inCrisis = (question: string): boolean => CRISIS.test(question);

const placeOf = (government: Government) => government.name.en;

const dealingsTool = (government: Government) => ({
  type: "function" as const,
  function: {
    name: "dealings",
    description: `How something is done with the authorities in ${government.place.en}, from first step to answer: who may, what to bring, cost, time, the office and what each residence permit changes. Use it whenever someone wants or needs something there, or has a problem there. Choose every dealing that bears on what they mean, whatever words or language they used; none if none fits. The dealings:\n${dealingsOf(
      government,
    )
      .map((p) => `${p.id}: ${p.title.en}`)
      .join("\n")}`,
    parameters: {
      type: "object",
      properties: {
        ids: {
          type: "array",
          items: { type: "string", enum: dealingsOf(government).map((p) => p.id) },
          description: `At most ${MAX_DEALINGS}, the closest first`,
        },
      },
      required: ["ids"],
    },
  },
});

const officesTool = (government: Government) => ({
  type: "function" as const,
  function: {
    name: "offices",
    description: `Offices, courts and online forms in ${government.place.en} by name or subject, with address, phone and hours. For a need no dealing covers, or when the question is where to go or whom to call.`,
    parameters: {
      type: "object",
      properties: {
        subject: { type: "string", description: "The subject in one to three German words" },
      },
      required: ["subject"],
    },
  },
});

const helpersTool = (government: Government) => ({
  type: "function" as const,
  function: {
    name: "helpers",
    description: `Associations, churches, foundations and shelters in ${government.place.en} that help beside the authorities, often at once and free: what they do, who may come, when, where, phone. Use it, together with dealings, whenever someone is short of money or in need. The needs:\n${needsOf(
      government,
    )
      .map(({ need }) => `${need.id}: ${need.title.en}`)
      .join("\n")}`,
    parameters: {
      type: "object",
      properties: {
        needs: {
          type: "array",
          items: { type: "string", enum: needsOf(government).map(({ need }) => need.id) },
        },
      },
      required: ["needs"],
    },
  },
});

const movesTool = (government: Government) => ({
  type: "function" as const,
  function: {
    name: "who_moves",
    description: `Who moves to ${government.place.en} and away from it, from and to where: people, households and income per year, and what the figures leave out, with dated political and tax events of those years where collected. Use it for any question about people moving in or out, net migration or where they go.`,
    parameters: { type: "object", properties: {}, required: [] as string[] },
  },
});

export const governmentTools = (government: Government) => [
  dealingsTool(government),
  helpersTool(government),
  officesTool(government),
  ...(movesAt(government.path) ? [movesTool(government)] : []),
];

/** Years of net figures told; the page draws them all. */
const MOVE_YEARS = 12;

/** A place's moves as sources, in the source's own currency. */
export function moveStatSources(government: Government): KnownSource[] {
  const found = movesAt(government.path);
  if (!found) return [];
  const { source, moves } = found;
  const href = whoMovesPath(government);
  const years = moves.years.filter((y) => net(y, "people") !== null);
  const latest = years.at(-1)!;
  const partners = moves.partners(latest.year);
  const n = (value: number) => value.toLocaleString("en");
  const top = (side: "in" | "out") =>
    largest(partners, side, 5)
      .map((p) => `${p.name} ${n(p[side].people!)}`)
      .join(", ");
  const money =
    latest.in.income !== null && latest.out.income !== null
      ? ` Income on their tax returns: arrivals ${source.currency} ${n(latest.in.income)}, those who left ${source.currency} ${n(latest.out.income)}.`
      : "";
  const happened = moveEventsAt(government.path);
  const events = happened
    ? [
        `Dated events follow, chosen by this rule, not by the figures. ${happened.rule} Say a figure came "after" an event, never "because of" it: nothing here shows that any event moved anybody.`,
        ...happened.events.map(
          (e) => `${e.effective}: ${e.title.en} (${e.actors.map((a) => a.name).join(", ")}).`,
        ),
      ]
    : [];
  return pieces(
    `Who moves, ${placeOf(government)} (${source.publisher})`,
    [
      `In ${latest.year}, ${n(latest.in.people!)} people arrived and ${n(latest.out.people!)} left: net ${n(net(latest, "people")!)} (arrived minus left).${money}`,
      `Most arrivals in ${latest.year} came from: ${top("in")}.`,
      `Most who left in ${latest.year} went to: ${top("out")}.`,
      `Net people by year: ${years
        .slice(-MOVE_YEARS)
        .map((y) => `${y.year}: ${n(net(y, "people")!)}`)
        .join("; ")}. The data begin in ${years[0]!.year}.`,
      source.brief,
      ...events,
    ],
    href,
  );
}

/** Said to the model that looks things up, on a place's pages. */
export const lookIn = (government: Government) =>
  `The reader is dealing with the authorities in ${government.place.en}. Call dealings with every dealing that bears on what they mean, even if a source in hand mentions the subject.`;

/** Lines joined into as few sources as their length allows. */
function pieces(head: string, lines: readonly string[], href: string): KnownSource[] {
  const out: string[] = [];
  for (const line of lines.filter(Boolean)) {
    const last = out.at(-1);
    if (last !== undefined && last.length + line.length < PIECE_CHARS)
      out[out.length - 1] = `${last} ${line}`;
    else out.push(`${head}: ${line}`);
  }
  return out.map((text) => ({ text, href }));
}

/** How a source on a dealing's residence permits begins: free of asking is not free of charge. */
const BY_PERMIT =
  "by residence permit (only whether the reader may; what the dealing itself needs and costs is apart)";

/**
 * "With permit F you may start at once, free" is the rule on working, not all a café needs: an
 * answer that rests on a dealing's permit rule alone, where that rule is not a no, leaves out the
 * licence and its price.
 */
export function onlyThePermit(
  sources: readonly { id: string; text: string; href?: string }[],
  cited: readonly string[],
): string[] {
  const used = sources.filter((s) => cited.includes(s.id));
  return used.flatMap((s) => {
    if (!s.text.includes(BY_PERMIT)) return [];
    if (!/: (Yes|Only after)/.test(s.text)) return [];
    const rest = sources.filter((x) => x.href === s.href && !x.text.includes(BY_PERMIT));
    if (!rest.length || rest.some((x) => cited.includes(x.id))) return [];
    return [
      `[${s.id}] says only whether the reader's permit lets them; say too what the dealing itself needs, costs and how long it takes, from ${rest.map((x) => `[${x.id}]`).join(", ")}`,
    ];
  });
}

/** A move's own page as sources: what stays first, then the steps of each case. */
function moveSources(move: Move, locale: Locale, government: Government): KnownSource[] {
  const say = (text: TaskText) => textIn(text, locale);
  const href = movePath(government, move.id);
  const title = `${say(move.title)} (${placeOf(government)})`;
  return [
    ...pieces(title, move.stays.map(say), href),
    ...[...move.cases, ...move.back].flatMap((c) =>
      pieces(
        `${title}, ${move.back.includes(c) ? "moving back: " : ""}${say(c.title)}`,
        [
          ...c.alerts.map(say),
          ...c.steps.map(
            (s, i) =>
              `${i + 1}. ${say(s.title)}. Signs or does it: ${say(s.who)} Fee: ${say(s.fee)} Deadline: ${say(s.deadline)}`,
          ),
        ],
        href,
      ),
    ),
  ];
}

/** Where the dealing answers a want that may be met elsewhere, that too, so it is offered unasked. */
function elsewhereSources(
  process: Process,
  locale: Locale,
  government: Government,
  title: string,
  href: string,
): KnownSource[] {
  const want = lineOf(government)
    .flatMap((level) => Object.entries(level.wants ?? {}))
    .find(([, way]) => way.dealings?.includes(process.id))?.[0];
  const found = want && elsewhereFor(government, want);
  if (!found) return [];
  const say = (text: TaskText) => textIn(text, locale);
  return [
    ...pieces(
      `${title}, or in another jurisdiction`,
      [
        say(found.stays),
        ...found.options.map((o) =>
          [`${say(o.place)}:`, o.cost ? say(o.cost) : "fees not read.", o.known ? say(o.known) : ""]
            .filter(Boolean)
            .join(" "),
        ),
      ],
      href,
    ),
    ...found.options.flatMap((o) => {
      const move = o.move ? moveIn(government, o.move) : null;
      return move ? moveSources(move, locale, government) : [];
    }),
  ];
}

/** One dealing as sources. With permits named, only their rules; else all of them. */
export function dealingSources(
  process: Process,
  locale: Locale,
  government: Government,
  permits: readonly Permit[] = [],
): KnownSource[] {
  const say = (text: TaskText) => textIn(text, locale);
  const href = processPath(process.id, government);
  const title = `${say(process.title)} (${placeOf(levelOf(process.id))})`;
  const offices = process.offices.flatMap((slug) => {
    const office = officeBySlug(slug);
    return office ? [`${office.name}${office.phone ? `, ${office.phone}` : ""}`] : [];
  });
  const remedy = process.remedy && REMEDIES[process.remedy];
  const rules = (permits.length ? permits : RESIDENCE_PERMITS).flatMap((permit) => {
    const rule = ruleFor(process.permits, permit);
    return rule
      ? [`With permit ${PERMIT_NAMES[permit].en}: ${VERDICTS[rule.verdict]} ${say(rule.text)}`]
      : [];
  });
  return [
    ...pieces(
      title,
      [
        say(process.body),
        // First, so that it is said with the first number taken from here.
        pageChanged(process) ? say(PAGE_CHANGED) : "",
        process.who ? `Who: ${say(process.who)}` : "",
        process.fee ? `Cost: ${say(process.fee)}` : "",
        process.time ? `Time: ${say(process.time)}` : "",
        offices.length ? `Office: ${offices.join("; ")}.` : "",
      ],
      href,
    ),
    ...pieces(`${title}, ${BY_PERMIT}`, [...new Set(rules)], href),
    ...pieces(
      `${title}, step by step`,
      process.steps.map((s, i) => `${i + 1}. ${say(s)}`),
      href,
    ),
    ...pieces(
      `${title}, what to have ready`,
      (process.bring ?? []).map((b) => `${say(b)};`),
      href,
    ),
    ...pieces(
      `${title}, afterwards`,
      [
        process.next ? say(process.next) : "",
        remedy ? `If the answer is no: ${say(remedy.text)}` : "",
      ],
      href,
    ),
    ...elsewhereSources(process, locale, government, title, href),
  ];
}

/** Who helps with a need, each as they say it themselves. */
const needSources = (n: NeedOf, locale: Locale, government: Government): KnownSource[] =>
  pieces(
    `${textIn(n.need.title, locale)} (${textIn(government.place, locale)})`,
    [
      ...n.helpers.map((helper) => {
        const h = helperView(helper, locale);
        return `${[
          `${h.name}${h.official ? " (a public service)" : ""}: ${h.does}`,
          h.terms,
          h.when,
          h.where && `Where: ${h.where}.`,
          h.phone && `Phone: ${h.phone}.`,
          h.changed && "Its page has changed since; check there first.",
        ]
          .filter(Boolean)
          .join(" ")}`;
      }),
      // Said to the model, and last: a reader sees how a source begins.
      "(These help beside the authorities. Name each with when, where and its number.)",
    ],
    helpPath(government, n.need.id),
  );
/** The help a person's own words ask for, in hand before any model thinks. */
export const helpSaid = (question: string, locale: Locale, government: Government): KnownSource[] =>
  needsSaid(government, question)
    .slice(0, 2)
    .flatMap((n) => needSources(n, locale, government));
/**
 * The first need the words name, as its page has it: whom to go to, when and where. Said before the
 * dealing when no model wrote, so that nobody without a bed reads about savings limits first.
 */
export function helpWritten(
  question: string,
  locale: Locale,
  government: Government,
): string | null {
  const said = needsSaid(government, question)[0];
  if (!said) return null;
  const lines = said.helpers.slice(0, HELPERS_WRITTEN).map((helper) => {
    const h = helperView(helper, locale);
    return `- ${[`**${h.name}:** ${h.does}`, h.terms, h.when, h.where && `${h.where}.`, h.phone]
      .filter(Boolean)
      .join(" ")}`;
  });
  const danger = dangerLine(government, said.need.id, locale);
  return [danger && `**${danger}**`, `**${textIn(said.need.title, locale)}**`, lines.join("\n")]
    .filter(Boolean)
    .join("\n\n");
}

/** Longer than this, or a question, and the words ask for more than the need they name. */
const SAID_IN = 90;
const ASKS =
  /[?？]|(?<!\p{L})(how|what|when|where|which|who|why|can|do|does|is|are|should|wie|was|wann|wo|wohin|welche\p{L}*|wer|warum|kann|darf|muss|soll|gibt es|comment|quand|où|quel\p{L}*|qui|pourquoi|puis-je|come|quando|dove|quale|chi|perché|posso|как|что|когда|где|куда|кто|почему|можно|можем|могу ли)(?!\p{L})|吗|什么|哪|怎么|ですか|ますか|どこ|어디|어떻게|나요|까요/iu;
/**
 * "I'm hungry and have no money" asks nothing that the page does not already answer: whom to go to,
 * when and where, at once and without a model. Null for a question, which one reads.
 */
export function needAnswered(
  question: string,
  named: readonly KnownSource[],
  locale: Locale,
  government: Government,
): { text: string; cards: DealingCard[] } | null {
  if (question.length > SAID_IN || ASKS.test(question) || permitsIn(question).length) return null;
  const text = helpWritten(question, locale, government);
  if (!text) return null;
  const cards = [
    ...helpCards(question, locale, government),
    ...cardsOf(dealingsIn(named).slice(0, 2), locale),
  ];
  return { text, cards };
}
/** The way to it, shown with the answer. */
export const helpCards = (
  question: string,
  locale: Locale,
  government: Government,
): DealingCard[] =>
  needsSaid(government, question)
    .slice(0, 2)
    .map((n) => ({
      href: helpPath(government, n.need.id),
      title: textIn(n.need.title, locale),
      detail: n.helpers.map((h) => h.name).join(" · "),
    }));

const officeSource = (slug: string): KnownSource[] => {
  const office = officeBySlug(slug);
  if (!office) return [];
  const dealings = processesOf(office).map((p) => `${p.title.en} (${p.id})`);
  return [
    {
      text: [
        `${office.name}${office.within.length ? ` (${office.within.join(", ")})` : ""}.`,
        office.address ? `Address: ${[office.address].flat().join(", ")}.` : "",
        office.phone ? `Phone: ${office.phone}.` : "",
        office.email ? `Email: ${office.email}.` : "",
        office.filing?.length ? "Takes formal submissions online." : "",
        dealings.length ? `Dealings here: ${dealings.join("; ")}.` : "",
      ]
        .filter(Boolean)
        .join(" "),
      href: officePath(office.slug),
    },
  ];
};

/** The page the reader is on, from the data it is drawn from; null where it is not a government's. */
export function governmentPage(path: string, locale: Locale, asked = ""): KnownSource[] | null {
  const government = governmentAt(path);
  // A town's own page lists no dealing: it is read like any other page.
  if (!government || !path.startsWith(`${GOVERNMENT_PATH}/`)) return null;
  const [kind, id] = path.split("/").slice(3);
  if (!kind) return []; // the page lists everything, and so does the tool
  if (kind === "who-moves") return moveStatSources(government);
  if (kind === "help") {
    const need = id ? needIn(government, id) : null;
    return need ? needSources(need, locale, government) : [];
  }
  if (kind === "move" && id) {
    const move = moveIn(government, id);
    return move ? moveSources(move, locale, government) : [];
  }
  if (kind === "do" && id) {
    const process = processIn(government, id);
    return process ? dealingSources(process, locale, government, permitsIn(asked)) : [];
  }
  if (kind === "life" && id) {
    const event = eventById(government, id);
    if (!event) return [];
    const steps = event.steps.map((step) => {
      const process = step.process ? processById(step.process) : null;
      const what = [
        process ? `${textIn(process.title, locale)} (${process.id})` : "",
        step.note ? textIn(step.note, locale) : "",
      ].filter(Boolean);
      return `${textIn(step.when, locale)}: ${what.join(": ")};`;
    });
    return pieces(textIn(event.title, locale), [textIn(event.lead, locale), ...steps], path);
  }
  return officeSource(kind);
}

/** What must be in hand whatever a model does: help in a crisis, or for someone being hurt. */
export const urgent = (question: string, locale: Locale, government: Government): KnownSource[] => {
  const { crisis, violence } = government.help;
  const page = inCrisis(question) ? crisis : HURT.test(question) ? violence : null;
  const help = page && processById(page);
  return help ? dealingSources(help, locale, government) : [];
};

/**
 * The dealings whose own words are the reader's, whatever a model chose. The search forgives typing
 * errors, so a word must be shared too: "vote" is not "Vater". The best fit comes first, also where
 * the search has only the second best: "I can't afford my rent" is more than a rent increase.
 */
export const likelyDealings = (
  question: string,
  locale: Locale,
  government: Government,
): KnownSource[] => {
  const shared = closestProcesses(question, government, 12, 0);
  const found = new Set(dealingsFor(government, question).map((p) => p.id));
  if (!shared.some((id) => found.has(id))) {
    if (shared.length) return [];
    // "I'm hungry" shares no word with a dealing, but it names a need.
    const need = needsSaid(government, question)[0]?.need;
    const process = need && dealingsForNeed(government, need)[0];
    return process ? dealingSources(process, locale, government, permitsIn(question)) : [];
  }
  return shared
    .filter((id, i) => i === 0 || found.has(id))
    .slice(0, 3)
    .flatMap((id) => dealingSources(processById(id)!, locale, government, permitsIn(question)));
};

/** The dealings that share the most words with the question: a guess, for when no model read it. */
export const closestDealings = (
  question: string,
  locale: Locale,
  government: Government,
): KnownSource[] =>
  closestProcesses(question, government).flatMap((id) =>
    dealingSources(processById(id)!, locale, government, permitsIn(question)),
  );

/** The dealing an address is the page of. */
const dealingAt = (href: string | undefined): { process: Process; at: Government } | null => {
  const at = governmentAt(href ?? "");
  const [, id] = /\/do\/([^/]+)$/.exec(href ?? "") ?? [];
  const process = at && id ? processIn(at, id) : null;
  return process && { process, at: at! };
};

/** The dealings among these sources, in their order. */
const dealingsIn = (sources: readonly { href?: string }[]) =>
  [...new Set(sources.map((s) => s.href))].flatMap((href) => dealingAt(href) ?? []);

/**
 * The answer as the pages themselves have it, for when no model wrote one that passed the check:
 * what it is, for whom, the reader's permit, the steps, cost and time, and whom to call. The first
 * dealing in full, the next two as cards. Null where the sources hold none.
 */
export function writtenOut(
  sources: readonly { href?: string }[],
  locale: Locale,
  permits: readonly Permit[],
): { text: string; cards: DealingCard[] } | null {
  const dealings = dealingsIn(sources).slice(0, 3);
  const process = dealings[0]?.process;
  if (!process) return null;
  const say = (text: TaskText) => textIn(text, locale);
  const rules = permits.flatMap((permit) => {
    const rule = ruleFor(process.permits, permit);
    return rule ? [`**${say(PERMIT_NAMES[permit])}:** ${say(rule.text)}`] : [];
  });
  const office = process.offices.map(officeBySlug).find((o) => o?.phone);
  const text = [
    `**${say(process.title)}**`,
    say(process.body),
    pageChanged(process) ? `*${say(PAGE_CHANGED)}*` : "",
    process.who ? say(process.who) : "",
    ...rules,
    process.steps.map((s, i) => `${i + 1}. ${say(s)}`).join("\n"),
    [process.fee, process.time].flatMap((x) => (x ? [say(x)] : [])).join(" · "),
    // One office of several for a district would be the wrong one for most readers.
    office && process.offices.length <= 2 ? `${office.name}: ${office.phone}` : "",
  ];
  return {
    text: text.filter(Boolean).join("\n\n"),
    cards: cardsOf(dealings, locale),
  };
}

/**
 * The first dealing among these sources in a few lines, its name a link to its page: enough to act
 * on while a model still reads the question. Null where there is none, or the reader is on its page.
 */
export function inShort(
  sources: readonly { href?: string }[],
  locale: Locale,
  path: string,
): string | null {
  const dealing = dealingsIn(sources)[0];
  if (!dealing) return null;
  const { href, title, detail } = cardOf(dealing.process, locale, dealing.at);
  if (href === path) return null;
  return [
    `**[${title}](${href})**`,
    textIn(dealing.process.body, locale),
    detail,
    pageChanged(dealing.process) ? `*${textIn(PAGE_CHANGED, locale)}*` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** Runs one of a place's tools; null for a tool that is not one of them. */
export function runGovernmentTool(
  name: string,
  args: Record<string, unknown>,
  locale: Locale,
  asked: string,
  government: Government,
): ToolResult | null {
  if (name === "dealings") {
    // Free models send a list, one word or a comma-separated line.
    const ids = [args.ids].flat().flatMap((v) => String(v ?? "").split(/[\s,]+/));
    const chosen = [...new Set(ids)]
      .flatMap((id) => processIn(government, id) ?? [])
      .slice(0, MAX_DEALINGS);
    return {
      summary: chosen.length
        ? `${chosen.length} dealings read`
        : "no such dealing; use the ids of the list, or offices",
      sources: chosen.flatMap((p) => dealingSources(p, locale, government, permitsIn(asked))),
    };
  }
  if (name === "helpers") {
    const wanted = [args.needs].flat().flatMap((v) => String(v ?? "").split(/[\s,]+/));
    const chosen = needsOf(government)
      .filter(({ need }) => wanted.includes(need.id))
      .slice(0, 3);
    return {
      summary: chosen.length ? "read who helps" : "no such need; use the ids of the list",
      sources: chosen.flatMap((n) => needSources(n, locale, government)),
    };
  }
  if (name === "who_moves") {
    const sources = moveStatSources(government);
    return { summary: sources.length ? "read who moves" : "no figures for this place", sources };
  }
  if (name === "offices") {
    const found = findIn(government, String(args.subject ?? ""), locale);
    const offices = found.offices.slice(0, 4).flatMap((o) => officeSource(o.slug));
    const forms = found.services.slice(0, 5).map((s) => ({
      text: `Online form of the City of Zürich: ${s.title}${s.official ? ` (${s.official})` : ""}. ${s.description}${s.office ? ` Office: ${s.office.name}.` : ""}`,
      ...(s.links[0] ? { href: s.links[0].url } : {}),
    }));
    return {
      summary: offices.length || forms.length ? "found" : "nothing under this word; try another",
      sources: [...offices, ...forms],
    };
  }
  return null;
}

function cardOf(process: Process, locale: Locale, at: Government): DealingCard {
  const detail = [process.time, process.fee].flatMap((x) => (x ? [textIn(x, locale)] : []));
  return {
    href: processPath(process.id, at),
    title: textIn(process.title, locale),
    ...(detail.length ? { detail: detail.join(" · ") } : {}),
  };
}

/** Where people can confirm it for each other, that comes before the office's paper. */
const confirmCard = (id: string, locale: Locale): DealingCard[] => {
  const confirm = CONFIRMS[id];
  if (!confirm) return [];
  const { title, lead } = confirmText(confirm, locale);
  return [{ href: askPath(confirm), title, detail: lead }];
};

/** The cards of these dealings, each with the plan that takes a person through it. */
function cardsOf(
  dealings: readonly { process: Process; at: Government }[],
  locale: Locale,
): DealingCard[] {
  const plans = (at: Government, id: string, how: "answers" | "beside") =>
    eventsOf(at)
      .filter((e) => e[how]?.includes(id))
      .map((e) => ({
        href: eventPath(at, e.id),
        title: textIn(e.title, locale),
        detail: textIn(e.lead, locale),
      }));
  const cards = dealings.flatMap(({ process, at }) => [
    ...confirmCard(process.id, locale),
    ...plans(at, process.id, "answers"),
    cardOf(process, locale, at),
    ...plans(at, process.id, "beside"),
  ]);
  return cards.filter((c, i) => cards.findIndex((x) => x.href === c.href) === i);
}

/** The dealings an answer rests on, as the cards under it, in the order it names them. */
export function dealingCards(
  sources: readonly { id: string; href?: string }[],
  ids: readonly string[],
  locale: Locale,
): DealingCard[] {
  const cited = ids.flatMap((id) => sources.find((s) => s.id === id) ?? []);
  return cardsOf(dealingsIn(cited).slice(0, MAX_DEALINGS), locale);
}
