import { complete, freeChain, usableChain } from "@bitbaum/ai-kit";
import { z } from "zod";
import { toLocale } from "@/i18n/routing";
import { selfOriginOf } from "@/lib/auth/actor";
import { readJsonBounded } from "@/lib/chat/body";
import { checkAssistantRequest, clientIp, toHeaders } from "@/lib/chat/rate-limit";
import { placesConfig } from "@/lib/config/places";
import { db } from "@/lib/db/client";
import { localized } from "@/lib/places/place-view";
import { answerQuery, queryPrompt, readQuery } from "@/lib/statistics/ask";
import { findStatistic, statisticMetrics } from "@/lib/statistics/present";
import { loadSeries } from "@/lib/statistics/read";
import { screenSeries } from "@/lib/statistics/sanity";

export const dynamic = "force-dynamic";
export const maxDuration = 45;

const Body = z.object({
  question: z.string().trim().min(3).max(300),
  locale: z.string().max(8).default("en"),
});

/**
 * "Which European country spends most on its government?": a model reads the
 * question as a query (statistic, group of places, highest or lowest), and
 * the answer is worked out from Solon's figures, each with its source, with
 * the link to that statistic's chart of those places. No figure is written by
 * a model; a question no statistic fits says so.
 */
export async function POST(req: Request) {
  if (req.headers.get("origin") !== selfOriginOf(req))
    return Response.json({ error: "Request origin was not recognized." }, { status: 403 });
  const read = await readJsonBounded(req);
  if (!read.ok) return Response.json({ error: "Ask a shorter question." }, { status: read.status });
  const parsed = Body.safeParse(read.body);
  if (!parsed.success) return Response.json({ error: "Ask a question." }, { status: 400 });
  const chain = usableChain(freeChain("SOLON"), process.env);
  if (!chain.length)
    return Response.json({ error: "The assistant is not available just now." }, { status: 503 });
  const limit = await checkAssistantRequest(clientIp(req.headers), "stats");
  if (!limit.allowed)
    return Response.json(
      { error: "Please wait a few minutes before asking again." },
      { status: 429, headers: toHeaders(limit) },
    );
  const locale = toLocale(parsed.data.locale);
  const metrics = statisticMetrics(placesConfig);
  let text = "";
  try {
    text = (
      await complete({
        chain,
        env: process.env,
        feature: "statistics-ask",
        maxTokens: 200,
        timeoutMs: 20000,
        messages: [
          {
            role: "system",
            content: queryPrompt(
              metrics.map((m) => ({ key: m.key, label: localized(m.label, "en") })),
            ),
          },
          { role: "user", content: parsed.data.question },
        ],
      })
    ).text;
  } catch {
    return Response.json({ error: "Solon could not read the question just now." }, { status: 502 });
  }
  const query = readQuery(text, new Set(metrics.map((m) => m.key)));
  if (!query) return Response.json({ answer: null });
  const metric = findStatistic(placesConfig, query.metric)!;
  const all = screenSeries(
    metric.plausible,
    await loadSeries(db, placesConfig, metric.key, locale),
  ).series;
  const answer = answerQuery(metric, all, query);
  return Response.json({
    answer: {
      ...answer,
      metric: { key: metric.key, label: localized(metric.label, locale), unit: metric.unit },
    },
  });
}
