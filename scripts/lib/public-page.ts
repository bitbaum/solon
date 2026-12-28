/**
 * An office's public page, asked for under our own name. Some offices do not answer GitHub's
 * computers at all (the city of Zürich, 2026-12-26); PUBLIC_PAGE_PROXY then names a way through
 * our own server (.github/workflows/data-refresh.yml opens it). An office that answers "no" is
 * taken at its word: only silence is asked again from there.
 */
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const AGENT = "Mozilla/5.0 (compatible; Solon source verifier; +https://solon.orangecat.ch)";
/** So many pages of a site in a row without any answer: the rest would only be waited for. */
const SILENT_AFTER = 3;
const unanswered = new Map<string, number>();
const run = promisify(execFile);

async function throughOurServer(url: string, proxy: string, timeoutMs: number): Promise<Response> {
  const { stdout, stderr } = await run(
    "curl",
    [
      ...["-sSL", "--compressed", "--max-time", String(timeoutMs / 1000), "--proxy", proxy],
      ...["-A", AGENT, "-w", "%{stderr}\n%{http_code} %{content_type}", "--", url],
    ],
    { encoding: "buffer", maxBuffer: 64 * 1024 * 1024 },
  );
  const [, status, type] = /(\d{3}) (.*)$/.exec(stderr.toString().trimEnd() + " ") ?? [];
  return new Response(new Uint8Array(stdout), {
    status: Number(status),
    headers: { "content-type": type?.trim() ?? "" },
  });
}

/** The page's answer, whatever its status; throws when there is none. */
export async function publicPage(url: string, timeoutMs = 20_000): Promise<Response> {
  const { host } = new URL(url);
  const proxy = process.env.PUBLIC_PAGE_PROXY;
  if ((unanswered.get(host) ?? 0) < SILENT_AFTER) {
    try {
      const response = await fetch(url, {
        headers: { "user-agent": AGENT },
        signal: AbortSignal.timeout(timeoutMs),
      });
      unanswered.delete(host);
      return response;
    } catch (error) {
      unanswered.set(host, (unanswered.get(host) ?? 0) + 1);
      if (!proxy) throw error;
    }
  }
  if (!proxy) throw new Error(`${host} does not answer`);
  return throughOurServer(url, proxy, timeoutMs);
}

/** Give every site another chance. */
export const askSilentSitesAgain = (): void => unanswered.clear();
