/**
 * Rubrics: how a legal feature is coded. A person reading a statute and placing
 * it on a scale is making a judgement, and a judgement made twice should come
 * out the same. So the question, every point of the scale (with a definition),
 * and the edge cases already decided are data, versioned; a coding names the
 * version it worked from, and a feature with no rubric is refused.
 */
import { z } from "zod";
import { localizedTextSchema } from "@/lib/config/places/schema";

export const rubricSchema = z
  .object({
    key: z.string().regex(/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/, "dotted lower snake case"),
    version: z.number().int().positive(),
    label: localizedTextSchema,
    /** What is asked of the text, in one sentence that has a yes-or-a-point for an answer. */
    question: localizedTextSchema,
    /** Every point a coding may take, ordered, each with what puts a case there. */
    scale: z
      .array(
        z.object({
          value: z.number(),
          label: localizedTextSchema,
          definition: localizedTextSchema,
        }),
      )
      .min(2),
    /** Cases that were hard and how they were decided, so the next reader decides them alike. */
    edgeCases: z.array(localizedTextSchema).default([]),
    /**
     * Which end of the scale leaves the decision to the person ("more free"), for a rubric
     * where that reading is plain: `lower` when a lower point means the law permits more.
     * Absent where the scale has no such end. It names the end, never which end is better.
     */
    freer: z.enum(["lower", "higher"]).optional(),
    author: z.string().min(1),
  })
  .refine((r) => new Set(r.scale.map((p) => p.value)).size === r.scale.length, {
    message: "a scale cannot have the same point twice",
  });
export type Rubric = z.infer<typeof rubricSchema>;
export type RubricInput = z.input<typeof rubricSchema>;

export function defineRubrics(input: readonly RubricInput[]): Rubric[] {
  const rubrics = input.map((r) => rubricSchema.parse(r));
  const seen = new Set<string>();
  for (const r of rubrics) {
    if (seen.has(r.key)) throw new Error(`rubric "${r.key}" is declared twice`);
    seen.add(r.key);
  }
  return rubrics;
}

/**
 * Places on a rubric with a free end, from the one that leaves the person most to
 * decide to the one that leaves them least; places on the same point share a rank.
 * Null when the rubric names no free end. The reading is the scale's, never a score:
 * each place keeps its point and the words that put it there.
 */
export function freerOrder<T>(
  rubric: Rubric,
  coded: readonly { item: T; value: number }[],
): { item: T; value: number; rank: number }[] | null {
  if (!rubric.freer) return null;
  const sign = rubric.freer === "lower" ? 1 : -1;
  const sorted = [...coded].sort((a, b) => sign * (a.value - b.value));
  const points = [...new Set(sorted.map((c) => c.value))];
  return sorted.map((c) => ({ ...c, rank: points.indexOf(c.value) + 1 }));
}

/** The scale's point for a value, or undefined when the value is not one. */
export const pointOf = (rubric: Rubric, value: number) =>
  rubric.scale.find((p) => p.value === value);
