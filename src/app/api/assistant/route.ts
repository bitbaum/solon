import { complete, NoVisionLinkError } from "@bitbaum/ai-kit";
import { sseResponse } from "@bitbaum/ai-kit/sse";
import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { locales, type Locale } from "@/i18n/routing";
import { ABOUT, conversation, instructions } from "@/lib/assistant/answer";
import type { AssistantEvent } from "@/lib/assistant/events";
import {
  closestDealings,
  dealingCards,
  governmentTools,
  helpCards,
  helpSaid,
  helpWritten,
  inCrisis,
  inShort,
  likelyDealings,
  onlyThePermit,
  lookIn,
  needAnswered,
  urgent,
  writtenOut,
} from "@/lib/assistant/government";
import { PAGE_TEXT_CHARS, textPieces, type KnownSource } from "@/lib/assistant/page";
import { movesPlaceOfPage, runWhoMoves, whoMovesTool } from "@/lib/assistant/moves";
import { pageSources, siteHref } from "@/lib/assistant/page-facts";
import { readPictures } from "@/lib/assistant/pictures";
import { compareSources, townsNamed } from "@/lib/assistant/compare";
import { matterAsked, servingAnswer, servingAt, servingSources } from "@/lib/assistant/serving";
import { assistantTools, changeRoutes, nearest } from "@/lib/assistant/tools";
import { selfOriginOf } from "@/lib/auth/actor";
import { certificateHelp } from "@/lib/certificates/help";
import { permitGuide, permitsIn } from "@/lib/government/permit-guide";
import { governmentAbout, governmentAt, lineOf, placePath } from "@/lib/government/governments";
import { readyIn, readySaid } from "@/lib/government/ready";
import { assistantAttachmentsSchema, PICTURE_BODY_BYTES } from "@/lib/chat/attachments";
import { readJsonBounded } from "@/lib/chat/body";
import { skippingSpent } from "@/lib/chat/cooldown";
import { firstToAnswer } from "@/lib/chat/first-to-answer";
import { chainFor, modelChoiceFields } from "@/lib/chat/model-choice";
import { checkAssistantRequest, clientIp, toHeaders } from "@/lib/chat/rate-limit";
import { placesConfig } from "@/lib/config/places";
import { townOf, townOfGovernment, type GovernedTown } from "@/lib/config/places/towns";
import { reportsIn } from "@/lib/wants/reports";
import { db } from "@/lib/db/client";
import { withDeadline } from "@/lib/law/ask/guard";
import { gather, writeReport } from "@/lib/statistics/research";
import { researchTools } from "@/lib/statistics/research-tools";

export const dynamic = "force-dynamic";
export const maxDuration = 120;
const DEADLINE_MS = (maxDuration - 8) * 1000;
/** A photographed letter is read into words first. */
const PICTURE_MS = 30_000;
/** All the models together may take this long to look up, and to write. */
const LOOK_UP_MS = 20_000;
const WRITE_MS = 40_000;
/** Where the steps can be given without a model, nobody waits that long for one. */
const LOOK_UP_DEALING_MS = 9_000;
const WRITE_DEALING_MS = 14_000;
/** A spent model back sooner than this is waited for. */
const PATIENCE_MS = 4_000;
/** Sources shown when no answer passed the check. */
const SHOWN_UNVERIFIED = 5;

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(6000) }))
    .min(1)
    .max(20),
  page: z.object({
    path: z.string().startsWith("/").max(300),
    search: z.string().max(2000).default(""),
    text: z.string().max(PAGE_TEXT_CHARS).optional(),
  }),
  attachments: assistantAttachmentsSchema,
  locale: z.enum(locales).default("en"),
  ...modelChoiceFields,
});

/** The two towns side by side, with what residents said where the database answers. */
async function comparison(towns: [GovernedTown, GovernedTown], question: string, locale: Locale) {
  const [a, b] = await Promise.all(towns.map((t) => reportsIn(db, t.slug).catch(() => ({}))));
  return compareSources(towns, question, locale, [a!, b!]);
}

/** Whether a look-up asked for this dealing by its id. */
const names = (args: Record<string, unknown>, href = ""): boolean =>
  JSON.stringify(args).includes(`"${href.split("/").at(-1)}"`);

/**
 * The assistant on every page. It answers from the page the reader is on
 * (lib/assistant/page-facts.ts), Solon's statistics and law, and shows an answer
 * only when every number and citation in it is one its sources hold. Public and
 * read-only, bounded by origin, size and a rate per address; free models, or
 * the reader's own key.
 */
export async function POST(req: Request) {
  if (req.headers.get("origin") !== selfOriginOf(req))
    return Response.json({ error: "Request origin was not recognized." }, { status: 403 });
  const read = await readJsonBounded(req, PICTURE_BODY_BYTES);
  if (!read.ok)
    return Response.json({ error: "Send a shorter question." }, { status: read.status });
  const parsed = Body.safeParse(read.body);
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== "user")
    return Response.json({ error: "Send a question." }, { status: 400 });
  const { chain, env, by, extraHeaders } = chainFor(parsed.data);
  if (!chain.length)
    return Response.json({ error: "The assistant is not available just now." }, { status: 503 });
  const limit = await checkAssistantRequest(clientIp(req.headers), "assistant");
  if (!limit.allowed)
    return Response.json(
      { error: "Please wait a few minutes before asking again." },
      { status: 429, headers: toHeaders(limit) },
    );
  const { messages, page, attachments, locale } = parsed.data;
  const question = messages.at(-1)!.content;
  const context = conversation(messages.slice(0, -1));
  /** What the reader has said so far: a permit named two questions ago still counts. */
  const asked = messages
    .filter((m) => m.role === "user")
    .map((m) => m.content)
    .join("\n");
  /** Whose authorities the reader deals with; null in a place whose dealings are not written out. */
  const government = governmentAbout(page.path, question);
  const at = governmentAt(page.path);
  /** The same, where the reader is on a government's own pages. */
  const here = at && government;
  const onPage = here !== null;
  /** A place two authorities claim, where what each offers is written out. */
  const serving = servingAt(page.path);
  const danger = government ? urgent(question, locale, government) : [];
  const onMainPage =
    at !== null && (page.path === placePath(at) || townOf(page.path.slice(1)) !== null);
  /** Two towns named, or one beside the reader's own: they are set side by side. */
  const towns = townsNamed(question, townOfGovernment(government?.id ?? ""));
  /** Who helps beside the authorities, where the reader's words ask for it. */
  const help = here ? helpCards(question, locale, here) : [];
  const pictures = attachments.flatMap((a) => (a.kind === "image" ? [a] : []));
  const files = attachments.flatMap((a) => (a.kind === "text" ? [a.content] : []));

  return sseResponse<AssistantEvent>(
    (emit, signal) =>
      withDeadline(
        (async () => {
          /** What the reader's own words name; a letter they sent says more than they do. */
          const named = here ? likelyDealings(question, locale, here) : [];
          // Someone who wants to die, or is being hurt, does not wait for a model.
          if (inCrisis(question) || (onPage && !attachments.length && !towns)) {
            const written = danger.length ? writtenOut([...danger, ...named], locale, []) : null;
            if (written) {
              emit({ type: "help", ...written });
              return;
            }
          }
          // Whom to call is known for the places written out; elsewhere, where to find it.
          if (!government && inCrisis(question)) {
            const t = await getTranslations({ locale, namespace: "Assistant" });
            emit({ type: "help", text: t("crisisAnywhere"), cards: [] });
            return;
          }
          const matter =
            serving && !attachments.length && !inCrisis(question)
              ? matterAsked(serving, question)
              : null;
          if (serving && matter) {
            const t = await getTranslations({ locale, namespace: "Places.serving" });
            emit({
              type: "help",
              ...servingAnswer(serving, matter, page.path, locale, {
                matter: (m) => t(`matters.${m}`),
                careful: t("carefulText"),
                unread: t("unread"),
              }),
            });
            return;
          }
          // Something one message settles: it is written for them, and no answer to read comes first.
          const ready =
            government && !attachments.length && !towns
              ? readySaid(question, government, locale)
              : null;
          if (ready && !danger.length) {
            const cards = writtenOut(named, locale, permitsIn(asked))?.cards ?? [];
            emit({ type: "help", text: ready.does, cards, ready });
            return;
          }
          // A certificate's code, or wanting to give one, is a button away: no model is needed.
          const certificate =
            attachments.length || named.length ? null : await certificateHelp(question, locale);
          if (certificate) {
            emit({ type: "help", ...certificate });
            return;
          }
          // A need said plainly has its answer on the page of who helps: nobody hungry waits for a model.
          const needed =
            here && !attachments.length && !towns && messages.length === 1
              ? needAnswered(question, named, locale, here)
              : null;
          if (needed) {
            emit({ type: "help", ...needed });
            return;
          }
          const draft = attachments.length
            ? null
            : [here ? helpWritten(question, locale, here) : null, inShort(named, locale, page.path)]
                .filter(Boolean)
                .join("\n\n");
          if (draft) emit({ type: "draft", text: draft });
          const ask = { chain, env, extraHeaders, patienceMs: PATIENCE_MS };
          const within = (ms: number) => AbortSignal.any([signal, AbortSignal.timeout(ms)]);
          if (pictures.length) {
            emit({ type: "step", step: "picture" });
            const reading = within(PICTURE_MS);
            try {
              files.push(
                await readPictures(pictures, (turns) =>
                  complete({
                    messages: turns,
                    env,
                    extraHeaders,
                    ...skippingSpent(chain),
                    signal: reading,
                    feature: "assistant",
                    maxTokens: 2500,
                    timeoutMs: 20_000,
                  }),
                ),
              );
            } catch (error) {
              if (signal.aborted) throw error;
              // An answer that passed over the letter would be an answer to something else.
              console.warn(
                "assistant: picture not read:",
                error instanceof NoVisionLinkError ? "no model that sees" : String(error),
              );
              emit({ type: "error", error: "The picture could not be read.", kind: "picture" });
              return;
            }
          }
          emit({ type: "step", step: "search" });
          const known: KnownSource[] = [
            // A page that cannot be read again is no reason not to answer from the rest.
            ...(await pageSources(page, locale, asked).catch((error) => {
              console.error(
                "assistant: page facts failed:",
                error instanceof Error ? error.message : error,
              );
              return [];
            })),
            ...files.flatMap((content) =>
              textPieces(content).map((text) => ({ text: `In the reader's file: ${text}` })),
            ),
            ...danger,
            ...(serving ? servingSources(serving, page.path) : []),
            ...(here ? helpSaid(question, locale, here) : []),
            // Checked rules on residence permits, so no model has to conclude one.
            // Switzerland's permits say nothing about anybody elsewhere.
            ...(!government || lineOf(government).some((g) => g.swissPermits)
              ? permitGuide(asked)
              : []
            ).map(({ text, title, url }) => ({
              text: `${title}: ${text}`,
              href: siteHref(url),
            })),
            ...(towns ? await comparison(towns, question, locale) : []),
            ABOUT,
            // The official ways to change the law of a place the question names: in hand from the
            // start, so the answer does not hang on a model thinking to look.
            ...changeRoutes(question, locale),
          ];
          // Who moves where: the place of the page where a count is held for it, else a place the model names.
          const movesHere = await movesPlaceOfPage(
            db,
            placesConfig,
            page.path,
            government?.path ?? null,
          );
          const moves = {
            spec: whoMovesTool(movesHere !== null),
            here: movesHere !== null,
            run: (args: Record<string, unknown>) => runWhoMoves(db, placesConfig, args, movesHere),
          };
          const tools = assistantTools(
            researchTools({ db, config: placesConfig, env: process.env }),
            locale,
            { asked, government, onPage, moves },
          );
          /** Where nothing else was found, what the reader's words resemble. */
          let guessed: KnownSource[] = [];
          const lookUp = within(named.length ? LOOK_UP_DEALING_MS : LOOK_UP_MS);
          /** Whether any model is there today. */
          let reached = false;
          const look = (from: KnownSource[], specs: unknown[], maxRounds: number) =>
            gather({
              question,
              context,
              known: from,
              tools: { ...tools, specs },
              web: tools.web === true,
              maxRounds,
              ...(here ? { hint: lookIn(here) } : {}),
              call: async (options) => {
                const reply = await firstToAnswer({
                  ...options,
                  ...ask,
                  signal: lookUp,
                  feature: "assistant",
                  timeoutMs: 10_000,
                });
                reached = true;
                return reply;
              },
              onStep: (tool, args) =>
                emit({
                  type: "activity",
                  tool,
                  detail: String(
                    args.query ??
                      args.subject ??
                      args.place ??
                      args.metric ??
                      args.key ??
                      args.topic ??
                      "",
                  ),
                }),
            });
          // On a government's pages one look at its own dealings and offices settles most questions; what
          // the reader's own words name is added whatever the model chose. Only a question that
          // neither they nor the page answers is looked for in the law and the rest of the site.
          let run = await look(
            known,
            here ? [...governmentTools(here), ...(movesHere ? [moves.spec] : [])] : tools.specs,
            onPage ? 1 : 2,
          );
          const withMore = (from: typeof run.sources, more: readonly KnownSource[]) => {
            const all = [...from];
            for (const s of more)
              if (!all.some((x) => x.text === s.text)) all.push({ ...s, id: `F${all.length + 1}` });
            return all;
          };
          // A comparison has its sources in hand; the dealings of one town would crowd them out.
          if (onPage && !towns) {
            const found = withMore(run.sources, named);
            run =
              found.length > known.length || !onMainPage
                ? { ...run, sources: found }
                : await look(known, tools.specs, 1);
          }
          if (
            here &&
            onMainPage &&
            !help.length &&
            run.sources.length === known.length &&
            !files.length &&
            !danger.length
          ) {
            guessed = closestDealings(question, locale, here);
            run = { ...run, sources: withMore(run.sources, guessed) };
          }
          const { sources } = run;
          emit({
            type: "sources",
            sources: sources.map((s) => (s.href ? { ...s, href: siteHref(s.href) } : s)),
          });
          emit({ type: "step", step: "write" });
          // Help for someone being hurt first, then what both the model and the reader's words name,
          // then either, then the page.
          // A letter the reader sent is answered by the dealing it was found to be about, or not at all.
          const looked = sources.slice(known.length);
          const both = looked.filter(
            (s) =>
              named.some((n) => n.href === s.href) && run.steps.some((x) => names(x.args, s.href)),
          );
          const plain = writtenOut(
            files.length ? looked : [...danger, ...both, ...named, ...looked, ...known],
            locale,
            permitsIn(asked),
          );
          const writing = within(plain ? WRITE_DEALING_MS : WRITE_MS);
          const answer = await writeReport({
            question,
            context,
            sources,
            language: locale,
            instructions: instructions(locale),
            alsoWrong: (cited) => onlyThePermit(sources, cited),
            write: async (turns) => {
              // Nobody was there a moment ago, and the steps are in hand: show them now.
              if (plain && !reached) throw new Error("no model was there to look");
              return firstToAnswer({
                messages: turns,
                ...ask,
                signal: writing,
                feature: "assistant",
                maxTokens: 1200,
                timeoutMs: 15_000,
              });
            },
          }).catch((error: unknown) => {
            // The reader left: nobody to show anything to.
            if (signal.aborted) throw error;
            // No model wrote: what was found is still an answer worth showing.
            console.warn(
              "assistant: no model wrote:",
              error instanceof Error ? error.message.slice(0, 500) : error,
            );
            // The reason is the provider's own words, with its account in them: it stays in the log.
            return { ok: false as const, problems: ["no model answered"] };
          });
          if (answer.ok) {
            const cards = [...help, ...dealingCards(sources, answer.cited, locale)];
            emit({
              type: "done",
              text: answer.text,
              model: answer.model,
              by,
              cards,
              ...readyIn(cards, government, locale),
            });
            return;
          }
          const why = answer.problems.join("; ").slice(0, 300);
          console.warn("assistant: answer refused:", why);
          if (plain) {
            emit(
              guessed.length
                ? { type: "closest", cards: [...help, ...plain.cards], why }
                : {
                    type: "written",
                    text: [
                      here && !files.length ? helpWritten(question, locale, here) : null,
                      plain.text,
                    ]
                      .filter(Boolean)
                      .join("\n\n"),
                    cards: [...help, ...plain.cards],
                    ...readyIn(plain.cards, government, locale),
                    why,
                  },
            );
            return;
          }
          const helped =
            here && help.length && !files.length ? helpWritten(question, locale, here) : null;
          if (helped) {
            emit({ type: "written", text: helped, cards: help, why });
            return;
          }
          // Offices alone were found, or nothing that says how: the pages it may be about.
          const near =
            here && onMainPage && !files.length
              ? writtenOut(closestDealings(question, locale, here), locale, permitsIn(asked))
              : null;
          if (near) {
            emit({ type: "closest", cards: near.cards, why });
            return;
          }
          const ids = nearest(sources, question, SHOWN_UNVERIFIED).map((s) => s.id);
          emit({ type: "unverified", ids, cards: dealingCards(sources, ids, locale), why });
        })(),
        DEADLINE_MS,
      ),
    {
      signal: req.signal,
      onError: (error) => {
        console.error("assistant: turn failed:", error instanceof Error ? error.message : error);
        return { type: "error", error: "Solon could not answer just now." };
      },
    },
  );
}
