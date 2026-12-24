import { LinkFailure, linkId } from "@bitbaum/ai-kit";
import { sseResponse } from "@bitbaum/ai-kit/sse";
import { z } from "zod";
import { locales } from "@/i18n/routing";
import { selfOriginOf } from "@/lib/auth/actor";
import { readJsonBounded } from "@/lib/chat/body";
import { firstToAnswer } from "@/lib/chat/first-to-answer";
import { chainFor, modelChoiceFields } from "@/lib/chat/model-choice";
import { checkAssistantRequest, clientIp, toHeaders } from "@/lib/chat/rate-limit";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { withDeadline } from "@/lib/law/ask/guard";
import type { Completer } from "@/lib/law/ask/plan";
import { loadPlaceLaw } from "@/lib/law/place-law";
import { runWish } from "@/lib/law/wish/run";
import { WISH_MAX } from "@/lib/law/wish/limits";
import type { WishEvent } from "@/lib/law/wish/wish";
import { loadPlacePage } from "@/lib/places/place-page";

export const maxDuration = 90;
const DEADLINE_MS = 80_000;
const CALL_MS = 20_000;

const Body = z.object({
  wish: z.string().trim().min(3).max(WISH_MAX),
  place: z.string().min(1).max(300),
  locale: z.enum(locales).default("en"),
  ...modelChoiceFields,
});

/** The same wish in the same place is answered twice a day, not once a reader. */
const KEPT_MS = 12 * 60 * 60 * 1000;
const KEPT_MAX = 300;
const kept = new Map<string, { at: number; events: WishEvent[] }>();

const findPlaceName = (path: string, on: string) =>
  loadPlacePage(db, placesConfig, path, on, "en").then((v) => v?.name ?? null);

/** What a person wants changed, answered with the three choices they have (wish.ts). */
export async function POST(req: Request) {
  if (req.headers.get("origin") !== selfOriginOf(req))
    return Response.json({ error: "Request origin was not recognized." }, { status: 403 });
  const read = await readJsonBounded(req, 4_000);
  const parsed = read.ok ? Body.safeParse(read.body) : null;
  if (!parsed?.success)
    return Response.json({ error: "Say in a sentence what you want." }, { status: 400 });
  const { wish, place, locale, own } = parsed.data;
  const key = `${locale}|${place}|${wish.toLowerCase()}`;
  const before = own ? undefined : kept.get(key);
  if (before && Date.now() - before.at < KEPT_MS)
    return sseResponse<WishEvent>(async (emit) => before.events.forEach((e) => emit(e)), {
      signal: req.signal,
      onError: () => ({ type: "error" }),
    });
  const { chain, env, extraHeaders } = chainFor(parsed.data);
  if (!chain.length)
    return Response.json({ error: "The assistant is not available just now." }, { status: 503 });
  const limit = await checkAssistantRequest(clientIp(req.headers), "wish");
  if (!limit.allowed)
    return Response.json(
      { error: "Please wait a few minutes." },
      { status: 429, headers: toHeaders(limit) },
    );
  const today = new Date().toISOString().slice(0, 10);
  const view = await loadPlacePage(db, placesConfig, place, today, locale);
  if (!view) return Response.json({ error: "That place is not known." }, { status: 404 });
  const law = await loadPlaceLaw(db, view.lawAuthorities ?? [], locale);
  // A place whose authority is not known here is still a place: it is asked about by its name.
  const levels = law.length
    ? law.map(({ key: k, name, acts }) => ({ key: k, name, acts }))
    : [{ key: "here", name: view.name, acts: 0 }];
  // Pages are searched in English, whatever the reader's language.
  const state = view.partOf[0]?.canonicalPath ?? place;
  const country =
    (locale === "en" ? null : await findPlaceName(state, today)) ??
    view.partOf[0]?.name ??
    view.name;
  const language = new Intl.DisplayNames(["en"], { type: "language" }).of(locale) ?? "English";

  return sseResponse<WishEvent>(
    (send, signal) => {
      const refused: string[] = [];
      // Each model has a minute's allowance of its own: a second try starts at another.
      const askFrom =
        (start: number): Completer =>
        (options) =>
          firstToAnswer({
            ...options,
            chain: [...chain.slice(start % chain.length), ...chain.slice(0, start % chain.length)],
            env,
            extraHeaders,
            feature: "law-wish",
            timeoutMs: CALL_MS,
            reasoning: "light",
            // Which and how, never the vendor's own words: those can name the account.
            onLinkFailure: (link, error) => {
              const { status, kind } = error instanceof LinkFailure ? error : {};
              refused.push([linkId(link), status ?? "no answer", kind].filter(Boolean).join(" "));
            },
            signal,
          });
      const events: WishEvent[] = [];
      const emit = (event: WishEvent) => {
        events.push(event);
        send(event);
        // Only a whole answer is kept: one with a part missing is worth asking again.
        const whole =
          event.type === "done" &&
          events.some((e) => e.type === "rules" && e.rules.length + e.found.length > 0) &&
          events.some((e) => e.type === "elsewhere" && e.places.length > 0);
        if (!whole || own) return;
        if (kept.size >= KEPT_MAX) kept.delete(kept.keys().next().value!);
        kept.set(key, { at: Date.now(), events });
      };
      return withDeadline(
        runWish({
          db,
          wish,
          place: view.name,
          country,
          levels,
          language,
          askFrom,
          refused,
          emit,
        }),
        DEADLINE_MS,
      );
    },
    {
      signal: req.signal,
      onError: (error) => {
        console.error("law-wish: failed:", error instanceof Error ? error.message : error);
        return { type: "error" };
      },
    },
  );
}
