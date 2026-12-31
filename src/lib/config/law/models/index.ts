/**
 * The model texts held in this repository (types.ts says what one is). A new
 * template is a file here and a line in this list; no code names one.
 */
import { BLANK } from "./blank";
import { TRIAL_PERMITS } from "./trial-permits";
import type { ModelText } from "./types";

export type { ModelCommentary, ModelProvision, ModelText } from "./types";

export const MODEL_TEXTS: readonly ModelText[] = [BLANK, TRIAL_PERMITS];

/** The register the model texts enter the law tables through, like any publisher's. */
export const MODEL_TEXTS_REGISTER = {
  key: "model-texts",
  licenceSpdx: "CC0-1.0",
  identityScheme: "publisher_ref",
} as const;

/** How a model text is named in the register: `<authority>:<ref>`. */
export const modelIdentity = (text: Pick<ModelText, "authority" | "ref">): string =>
  `${text.authority}:${text.ref}`;

export const modelByIdentity = (identity: string): ModelText | null =>
  MODEL_TEXTS.find((t) => modelIdentity(t) === identity) ?? null;
