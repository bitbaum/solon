import { sseResponse } from "@bitbaum/ai-kit/sse";
import { z } from "zod";
import { locales } from "@/i18n/routing";
import { selfOriginOf } from "@/lib/auth/actor";
import { readJsonBounded } from "@/lib/chat/body";
import { firstToAnswer } from "@/lib/chat/first-to-answer";
import { chainFor, modelChoiceFields } from "@/lib/chat/model-choice";
import { checkAssistantRequest, clientIp, toHeaders } from "@/lib/chat/rate-limit";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import { COUNTRIES } from "@/lib/config/world/countries";
import { db } from "@/lib/db/client";
import { withDeadline } from "@/lib/law/ask/guard";
import type { Completer } from "@/lib/law/ask/plan";
import { authorityName, loadAuthorityNames } from "@/lib/law/authority-names";
import { authorityOf } from "@/lib/law/places";
import { PROGRAMME_LIMITS } from "@/lib/law/programme/hash";
import { runSuggest } from "@/lib/law/reform/run";
import { lawSources } from "@/lib/law/reform/sources";
import type { SuggestEvent } from "@/lib/law/reform/suggest";

export const maxDuration = 90;
const DEADLINE_MS = 80_000;
const CALL_MS = 25_000;

const Body = z.object({
  aim: z.string().trim().min(3).max(PROGRAMME_LIMITS.aim),
  authority: z.string().min(1).max(80),
  locale: z.enum(locales).default("en"),
  ...modelChoiceFields,
});

/**
 * Suggested drafts for an aim (src/lib/law/reform/suggest.ts). Open to a
 * reader who is not signed in, like a wish: it reads held law and asks the
 * free models, and writes nothing. No answer is kept on the server; what the
 * reader sees is held in their own tab until they file a draft themselves,
 * through the ordinary pages.
 */
export async function POST(req: Request) {
  if (req.headers.get("origin") !== selfOriginOf(req))
    return Response.json({ error: "Request origin was not recognized." }, { status: 403 });
  const read = await readJsonBounded(req, 4_000);
  const parsed = read.ok ? Body.safeParse(read.body) : null;
  if (!parsed?.success)
    return Response.json({ error: "Say the aim in a sentence." }, { status: 400 });
  const { aim, locale } = parsed.data;
  const target = authorityOf(parsed.data.authority);
  // A collection of model texts is no place a law can be proposed for.
  if (!target || target.models)
    return Response.json({ error: "That place is not known." }, { status: 404 });
  const { chain, env, extraHeaders } = chainFor(parsed.data);
  if (!chain.length)
    return Response.json({ error: "The assistant is not available just now." }, { status: 503 });
  const limit = await checkAssistantRequest(clientIp(req.headers), "wish");
  if (!limit.allowed)
    return Response.json(
      { error: "Please wait a few minutes." },
      { status: 429, headers: toHeaders(limit) },
    );
  const names = await loadAuthorityNames(locale);
  const language = new Intl.DisplayNames(["en"], { type: "language" }).of(locale) ?? "English";
  // Every place a sentence could name, in English and in the reader's language (reform/guard.ts).
  const regions = [locale, "en"].map(
    (l) => new Intl.DisplayNames([l], { type: "region", fallback: "none" }),
  );
  const places = [
    ...new Set([
      ...COUNTRIES.flatMap((c) => [c.name, ...regions.flatMap((r) => r.of(c.a2) ?? [])]),
      ...LAW_AUTHORITIES.filter((a) => !a.models).flatMap((a) => [
        a.label,
        authorityName(names, a.key),
      ]),
    ]),
  ];

  return sseResponse<SuggestEvent>(
    (emit, signal) => {
      // Each model has a minute's allowance of its own: a second try starts at another.
      const askFrom =
        (start: number): Completer =>
        (options) =>
          firstToAnswer({
            ...options,
            chain: [...chain.slice(start % chain.length), ...chain.slice(0, start % chain.length)],
            env,
            extraHeaders,
            feature: "law-reform-suggest",
            timeoutMs: CALL_MS,
            reasoning: "light",
            signal,
          });
      return withDeadline(
        runSuggest({
          aim,
          place: target.label,
          placeName: authorityName(names, target.key),
          language,
          places,
          sources: lawSources(db, {
            authority: target.key,
            locale,
            nameOf: (key) => authorityName(names, key),
          }),
          askFrom,
          emit,
        }),
        DEADLINE_MS,
      );
    },
    {
      signal: req.signal,
      onError: (error) => {
        console.error(
          "law-reform-suggest: failed:",
          error instanceof Error ? error.message : error,
        );
        return { type: "error" };
      },
    },
  );
}
