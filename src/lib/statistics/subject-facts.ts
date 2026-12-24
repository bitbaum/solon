/**
 * The numbered facts of one statistics page, read from the database: what the page's explanation
 * (api/v1/statistics/explain) and the assistant (lib/assistant) both answer from. A client names
 * the page, never its figures.
 */
import { z } from "zod";
import { placesConfig } from "@/lib/config/places";
import { GAPS } from "@/lib/config/statistics/gaps";
import { METHODOLOGIES } from "@/lib/config/statistics/methodologies";
import { db } from "@/lib/db/client";
import { buildBrief, type BriefFact } from "./brief";
import { buildDimensionBrief } from "./dimension-brief";
import { loadDimensionPage } from "./dimension-page";
import { gapPlaceName } from "./gap-places";
import { buildGapsBrief } from "./gaps-brief";
import { buildMethodBrief } from "./method-brief";
import { loadMetricPage } from "./metric-page";
import { MAX_PLACES } from "./views";

export const statisticsSubject = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("metric"),
    metric: z.string().min(1).max(80),
    places: z
      .array(z.string().regex(/^[A-Za-z0-9_-]{1,40}$/))
      .max(MAX_PLACES)
      .default([]),
    from: z.string().max(4).optional(),
    to: z.string().max(4).optional(),
  }),
  z.object({ kind: z.literal("method"), method: z.string().min(1).max(80) }),
  z.object({ kind: z.literal("gaps"), topic: z.string().min(1).max(80) }),
  z.object({
    kind: z.literal("dimension"),
    dimension: z.string().min(1).max(80),
    x: z.string().max(80).optional(),
    y: z.string().max(80).optional(),
  }),
]);
export type StatisticsSubject = z.infer<typeof statisticsSubject>;

/** The page's facts in English, whatever the reader's language; null for a page that is not known. */
export async function factsFor(subject: StatisticsSubject): Promise<BriefFact[] | null> {
  if (subject.kind === "gaps") {
    const topic = GAPS.topics.find((t) => t.key === subject.topic);
    if (!topic) return null;
    return buildGapsBrief(topic, GAPS.coverage, (id) => gapPlaceName(id, "en"));
  }
  if (subject.kind === "method") {
    const m = METHODOLOGIES.find((x) => x.key === subject.method);
    return m ? buildMethodBrief(m) : null;
  }
  if (subject.kind === "metric") {
    const page = await loadMetricPage(db, placesConfig, subject.metric, "en", {
      places: subject.places,
      from: subject.from,
      to: subject.to,
    });
    return page ? buildBrief({ ...page, thisYear: new Date().getUTCFullYear() }, "en") : null;
  }
  const page = await loadDimensionPage(db, placesConfig, subject.dimension, "en", {
    x: subject.x,
    y: subject.y,
  });
  return page ? buildDimensionBrief(page, "en") : null;
}
