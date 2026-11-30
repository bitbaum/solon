/**
 * Which model answers a reader's question: their own key, or Solon's free
 * models with the one they picked asked first.
 *
 * The rules are `@bitbaum/ai-kit/choice`'s, the same as in every bitbaum
 * product: a reader's own key replaces the chain and never falls through to
 * Solon's models, and a request can only reorder the free ones. This file
 * holds what is Solon's: its free chain and its name.
 *
 * Solon sells no plan yet, so no paid link is passed. When it does, the plan's
 * links and whether this reader holds it go in here, and nowhere else.
 */
import { freeChain, usableChain } from "@bitbaum/ai-kit";
import { chooseChain, pickableModels, type ChosenChain } from "@bitbaum/ai-kit/choice";
import { z } from "zod";

type Env = Record<string, string | undefined>;

/** What a request may carry about the model; read by `chainFor`, never trusted. */
export const modelChoiceFields = {
  /** The reader's own key, as the model sheet saves it. Checked in `chainFor`. */
  own: z
    .object({ vendor: z.string().max(40), key: z.string().max(400), model: z.string().max(200) })
    .optional(),
  /** The free model the reader asked to be tried first. */
  prefer: z.string().max(200).optional(),
};

const SITE = { url: "https://solon.orangecat.ch", title: "Solon" };

export function chainFor(
  choice: { own?: unknown; prefer?: unknown },
  env: Env = process.env,
): ChosenChain {
  return chooseChain({
    free: usableChain(freeChain("SOLON"), env),
    env,
    own: choice.own,
    prefer: choice.prefer,
    site: SITE,
  });
}

/** The models that answer without a key, in the order they are tried. */
export function freeModels(env: Env = process.env): string[] {
  return pickableModels(usableChain(freeChain("SOLON"), env));
}
