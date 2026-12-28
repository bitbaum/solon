/** An office's public page, asked for under our own name; a site that never answers is soon left alone. */
const AGENT = "Mozilla/5.0 (compatible; Solon source verifier; solon.orangecat.ch)";
/** So many pages of a site in a row without any answer: the rest would only be waited for. */
const SILENT_AFTER = 3;
const unanswered = new Map<string, number>();

/** Thrown without asking: the site has been silent for a while. */
export class SilentSite extends Error {}

/** The page's answer, whatever its status; throws when there is none. */
export async function publicPage(url: string, timeoutMs = 20_000): Promise<Response> {
  const { host } = new URL(url);
  const before = unanswered.get(host) ?? 0;
  if (before >= SILENT_AFTER) throw new SilentSite(`${host} does not answer`);
  try {
    const response = await fetch(url, {
      headers: { "user-agent": AGENT },
      signal: AbortSignal.timeout(timeoutMs),
    });
    unanswered.delete(host);
    return response;
  } catch (error) {
    unanswered.set(host, before + 1);
    throw error;
  }
}

/** Give every site another chance. */
export const askSilentSitesAgain = (): void => unanswered.clear();
