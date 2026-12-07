/**
 * Caching for the cite: an hour fresh, a day stale while revalidating, and the
 * hash of the article's words as the ETag, so a client that stored the hash can
 * ask "has it changed?" and get a 304. Pure.
 */
export const CITE_CACHE_CONTROL = "public, max-age=3600, stale-while-revalidate=86400";

export function citeHeaders(contentHash: string | null): Record<string, string> {
  return {
    "Cache-Control": CITE_CACHE_CONTROL,
    ...(contentHash ? { ETag: `"${contentHash}"` } : {}),
  };
}

/** Whether If-None-Match names the current hash (quoted or not, weak or not, or `*`). */
export function notModified(ifNoneMatch: string | null, contentHash: string | null): boolean {
  if (!ifNoneMatch || !contentHash) return false;
  return ifNoneMatch
    .split(",")
    .map((tag) => tag.trim().replace(/^W\//, "").replace(/^"|"$/g, ""))
    .some((tag) => tag === "*" || tag === contentHash);
}
