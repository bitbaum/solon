import { complete, freeChain, usableChain } from "@bitbaum/ai-kit";
import { z } from "zod";
import { toLocale } from "@/i18n/routing";
import { selfOriginOf } from "@/lib/auth/actor";
import { readJsonBounded } from "@/lib/chat/body";
import { skippingSpent } from "@/lib/chat/cooldown";
import { checkAssistantRequest, clientIp, toHeaders } from "@/lib/chat/rate-limit";
import { explain } from "@/lib/statistics/explain-run";
import { factsFor, statisticsSubject } from "@/lib/statistics/subject-facts";

export const dynamic = "force-dynamic";
export const maxDuration = 90;

const Body = z.object({
  locale: z.string().max(8).default("en"),
  question: z.string().trim().min(1).max(300).optional(),
  subject: statisticsSubject,
});

/**
 * An AI explanation of one statistics page. The client names the page, never
 * its figures: they are read here from the database, turned into numbered
 * facts and given to the model, and what comes back is checked against them
 * (src/lib/statistics/explain.ts) before it is returned.
 */
export async function POST(req: Request) {
  if (req.headers.get("origin") !== selfOriginOf(req))
    return Response.json({ error: "Request origin was not recognized." }, { status: 403 });
  const read = await readJsonBounded(req);
  if (!read.ok) return Response.json({ error: "Send a shorter request." }, { status: read.status });
  const parsed = Body.safeParse(read.body);
  if (!parsed.success) return Response.json({ error: "Name a statistics page." }, { status: 400 });
  const chain = usableChain(freeChain("SOLON"), process.env);
  if (!chain.length)
    return Response.json({ error: "The assistant is not available just now." }, { status: 503 });
  const limit = await checkAssistantRequest(clientIp(req.headers), "stats");
  if (!limit.allowed)
    return Response.json(
      { error: "Please wait a few minutes before asking again." },
      { status: 429, headers: toHeaders(limit) },
    );

  const { subject, question } = parsed.data;
  const locale = toLocale(parsed.data.locale);
  // The facts the model reads are English whatever the page's language; it writes in the reader's.
  const facts = await factsFor(subject);
  if (!facts) return Response.json({ error: "That page is not known." }, { status: 404 });

  try {
    const result = await explain(facts, {
      language: locale,
      question,
      ask: (messages) =>
        complete({
          messages,
          ...skippingSpent(chain),
          env: process.env,
          feature: "statistics-explain",
          maxTokens: 900,
          timeoutMs: 40000,
        }),
    });
    if (!result.ok) {
      return Response.json(
        { error: "The explanation could not be checked against the figures, so it is not shown." },
        { status: 502 },
      );
    }
    return Response.json({ text: result.text, cited: result.cited, model: result.model });
  } catch {
    return Response.json({ error: "Solon could not explain this just now." }, { status: 502 });
  }
}
