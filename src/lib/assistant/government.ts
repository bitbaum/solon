/**
 * What the assistant knows of dealing with Zürich's authorities: every dealing
 * written out on /government/zurich, its offices and the city's online forms.
 * The model reads the list of dealings and picks; the steps, costs and permit
 * rules it answers from are the pages' own (lib/config/services/zurich).
 */
import type { Locale } from "@/i18n/routing";
import { textIn, type TaskText } from "@/lib/config/services/types";
import {
  PERMIT_NAMES,
  PROCESSES,
  REMEDIES,
  RESIDENCE_PERMITS,
  ruleFor,
  type Permit,
  type Process,
} from "@/lib/config/services/zurich/processes";
import { permitsIn, VERDICTS } from "@/lib/government/permit-guide";
import {
  closestProcesses,
  eventById,
  findInZurich,
  officeBySlug,
  processById,
  processesOf,
  processPath,
  ZURICH_PATH,
} from "@/lib/government/zurich";
import type { ToolResult } from "@/lib/statistics/research";
import type { DealingCard } from "./events";
import type { KnownSource } from "./page";

/** A tool's source is cut at 1200 characters (research.ts): a longer dealing is several sources. */
const PIECE_CHARS = 1100;
const MAX_DEALINGS = 4;

export const isGovernment = (path: string): boolean =>
  path === ZURICH_PATH || path.startsWith(`${ZURICH_PATH}/`);

/** Someone is being hurt: the page with the numbers to call is in hand before any model thinks. */
const HURT =
  /\b(hit(s|ting)?|beat(s|ing|en)?|slap(s|ped)?|chok(es|ed|ing)|threaten(s|ed|ing)?|stalk(s|ed|ing)?|hurt(s|ing)?|attack(s|ed)?|abus(es|ed|ing)) (me|us|my|her|him)\b|\b(i('m| am| was)|been) (being )?(beaten|threatened|stalked|abused|raped|assaulted|attacked)|\brap(e|ed|es)\b|domestic (violence|abuse)|schlägt (mich|uns|sie|ihn|meine?)|geschlagen|häusliche gewalt|bedroht (mich|uns|sie)|vergewaltig|misshandel|me (frappe|bat|menace)|violences? (conjugale|domestique)|mi (picchia|minaccia)|violenza domestica|(меня|мне) (бь[её]т|угрожа)|бь[её]т меня|насили/iu;

/** Someone may take their life: they are shown whom to call at once, in words no model wrote. */
const CRISIS =
  /\b(kill(ing)?|hurt(ing)?|harm(ing)?) myself\b|\bsuicid|\bend (it all|my life)\b|\b(want|wanna|going) to die\b|don'?t want to (live|be here)|no reason to live|selbstmord|suizid|(bringe?|bring) mich um|mich umbringen|will (nicht mehr leben|sterben)|\bme (suicider|tuer)\b|(veux|envie de) mourir|(mi|voglio) (uccid|ammazz)|uccidermi|ammazzarmi|voglio morire|суицид|самоубий|поконч\p{L}* с собой|убью себя|(хочу|хочется) умереть|не хочу жить|自杀|自殺|想死|不想活|死にたい|消えたい|자살|죽고 싶|죽고싶/iu;
export const inCrisis = (question: string): boolean => CRISIS.test(question);

const DEALINGS_TOOL = {
  type: "function" as const,
  function: {
    name: "zurich_dealings",
    description: `How something is done with the authorities in the city and canton of Zürich, from first step to answer: who may, what to bring, cost, time, the office and what each residence permit changes. Use it whenever someone wants or needs something in Zürich, or has a problem there. Choose every dealing that bears on what they mean, whatever words or language they used; none if none fits. The dealings:\n${PROCESSES.map((p) => `${p.id}: ${p.title.en}`).join("\n")}`,
    parameters: {
      type: "object",
      properties: {
        ids: {
          type: "array",
          items: { type: "string", enum: PROCESSES.map((p) => p.id) },
          description: `At most ${MAX_DEALINGS}, the closest first`,
        },
      },
      required: ["ids"],
    },
  },
};

const OFFICES_TOOL = {
  type: "function" as const,
  function: {
    name: "zurich_offices",
    description:
      "Offices, courts and the city's online forms in Zürich by name or subject, with address, phone and hours. For a need no dealing covers, or when the question is where to go or whom to call.",
    parameters: {
      type: "object",
      properties: {
        subject: { type: "string", description: "The subject in one to three German words" },
      },
      required: ["subject"],
    },
  },
};

export const GOVERNMENT_TOOLS = [DEALINGS_TOOL, OFFICES_TOOL];

/** Said to the model that looks things up, on Zürich's pages. */
export const LOOK_IN_ZURICH =
  "The reader is dealing with the authorities in Zürich. Call zurich_dealings with every dealing that bears on what they mean, even if a source in hand mentions the subject.";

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

/** One dealing as sources. With permits named, only their rules; else all of them. */
export function dealingSources(
  process: Process,
  locale: Locale,
  permits: readonly Permit[] = [],
): KnownSource[] {
  const say = (text: TaskText) => textIn(text, locale);
  const href = processPath(process.id);
  const title = `${say(process.title)} (Zürich)`;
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
  ];
}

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
      href: `${ZURICH_PATH}/${office.slug}`,
    },
  ];
};

/** The page the reader is on, from the data it is drawn from; null where it is not one of Zürich's. */
export function governmentPage(path: string, locale: Locale, asked = ""): KnownSource[] | null {
  if (!isGovernment(path)) return null;
  const [kind, id] = path.slice(ZURICH_PATH.length + 1).split("/");
  if (!kind) return []; // the page lists everything, and so does the tool
  if (kind === "do" && id) {
    const process = processById(id);
    return process ? dealingSources(process, locale, permitsIn(asked)) : [];
  }
  if (kind === "life" && id) {
    const event = eventById(id);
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
export const urgent = (question: string, locale: Locale): KnownSource[] => {
  const page = inCrisis(question) ? "crisis" : HURT.test(question) ? "victim-support" : null;
  const help = page && processById(page);
  return help ? dealingSources(help, locale) : [];
};

/**
 * The dealings whose own words are the reader's, whatever a model chose. The search forgives typing
 * errors, so a word must be shared too: "vote" is not "Vater". The best fit comes first, also where
 * the search has only the second best: "I can't afford my rent" is more than a rent increase.
 */
export const likelyDealings = (question: string, locale: Locale): KnownSource[] => {
  const shared = closestProcesses(question, 12, 0);
  const found = new Set(findInZurich(question, locale).tasks.map((task) => task.id));
  if (!shared.some((id) => found.has(id))) return [];
  return shared
    .filter((id, i) => i === 0 || found.has(id))
    .slice(0, 3)
    .flatMap((id) => dealingSources(processById(id)!, locale, permitsIn(question)));
};

/** The dealings that share the most words with the question: a guess, for when no model read it. */
export const closestDealings = (question: string, locale: Locale): KnownSource[] =>
  closestProcesses(question).flatMap((id) =>
    dealingSources(processById(id)!, locale, permitsIn(question)),
  );

/** The dealings among these sources, in their order. */
const dealingsIn = (sources: readonly { href?: string }[]): Process[] => {
  const prefix = processPath("");
  const ids = sources.flatMap((s) =>
    s.href?.startsWith(prefix) ? s.href.slice(prefix.length) : [],
  );
  return [...new Set(ids)].flatMap((id) => processById(id) ?? []);
};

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
  const process = dealings[0];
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
    process.who ? say(process.who) : "",
    ...rules,
    process.steps.map((s, i) => `${i + 1}. ${say(s)}`).join("\n"),
    [process.fee, process.time].flatMap((x) => (x ? [say(x)] : [])).join(" · "),
    // One office of several for a district would be the wrong one for most readers.
    office && process.offices.length <= 2 ? `${office.name}: ${office.phone}` : "",
  ];
  return {
    text: text.filter(Boolean).join("\n\n"),
    cards: dealings.map((p) => cardOf(p, locale)),
  };
}

/** Runs one of Zürich's tools; null for a tool that is not one of them. */
export function runGovernmentTool(
  name: string,
  args: Record<string, unknown>,
  locale: Locale,
  asked: string,
): ToolResult | null {
  if (name === "zurich_dealings") {
    // Free models send a list, one word or a comma-separated line.
    const ids = [args.ids].flat().flatMap((v) => String(v ?? "").split(/[\s,]+/));
    const chosen = [...new Set(ids)].flatMap((id) => processById(id) ?? []).slice(0, MAX_DEALINGS);
    return {
      summary: chosen.length
        ? `${chosen.length} dealings read`
        : "no such dealing; use the ids of the list, or zurich_offices",
      sources: chosen.flatMap((p) => dealingSources(p, locale, permitsIn(asked))),
    };
  }
  if (name === "zurich_offices") {
    const found = findInZurich(String(args.subject ?? ""), locale);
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

function cardOf(process: Process, locale: Locale): DealingCard {
  const detail = [process.time, process.fee].flatMap((x) => (x ? [textIn(x, locale)] : []));
  return {
    href: processPath(process.id),
    title: textIn(process.title, locale),
    ...(detail.length ? { detail: detail.join(" · ") } : {}),
  };
}

/** The dealings an answer rests on, as the cards under it, in the order it names them. */
export function dealingCards(
  sources: readonly { id: string; href?: string }[],
  ids: readonly string[],
  locale: Locale,
): DealingCard[] {
  const prefix = processPath("");
  const cited = ids.flatMap((id) => {
    const href = sources.find((s) => s.id === id)?.href;
    return href?.startsWith(prefix) ? [href.slice(prefix.length)] : [];
  });
  return [...new Set(cited)].slice(0, MAX_DEALINGS).flatMap((id) => {
    const process = processById(id);
    return process ? [cardOf(process, locale)] : [];
  });
}
