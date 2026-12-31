/** What the programme routes share: one draft as a request names it. */
import { z } from "zod";
import { PROGRAMME_LIMITS } from "./hash";

export const ItemSchema = z.object({
  /** A draft: an amendment of the place's own law, or a draft proposed for it. */
  amendment: z.uuid(),
  /** The revision held; the draft's latest when left out. */
  revision: z.number().int().min(1).optional(),
  note: z.string().max(PROGRAMME_LIMITS.note).optional(),
});
