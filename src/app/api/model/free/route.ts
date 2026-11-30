import { freeModels } from "@/lib/chat/model-choice";

export const dynamic = "force-dynamic";

/**
 * The models that answer a reader who brought no key, in the order they are
 * tried: what the model sheet offers as a choice. Read from the chain this
 * deployment runs, so the list is true the moment a model is swapped. Model
 * ids only: no key, no address, nothing about limits.
 */
export function GET() {
  return Response.json(
    { models: freeModels() },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
