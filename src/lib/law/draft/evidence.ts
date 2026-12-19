import { EVIDENCE_HOSTS, type EvidenceKind } from "@/lib/config/law/evidence-hosts";

export type { EvidenceKind };

export const URL_MAX = 500;

/**
 * An evidence link as it may be stored: https, no user name or password, at
 * most URL_MAX characters. Null otherwise. Pure.
 */
export function safeHttpsUrl(raw: string): string | null {
  const text = raw.trim();
  if (!text || text.length > URL_MAX * 4) return null;
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || !url.hostname) return null;
  return url.href.length <= URL_MAX ? url.href : null;
}

/** The host a reader is shown, and what kind of source it is. Pure. */
export function classifyEvidence(raw: string): { host: string; kind: EvidenceKind } {
  let host = "";
  try {
    // The URL parser lower-cases and writes an internationalised name as punycode,
    // so a lookalike letter never compares equal.
    host = new URL(raw).hostname.replace(/\.$/, "");
  } catch {
    return { host: "", kind: "other" };
  }
  const match = EVIDENCE_HOSTS.find((e) => host === e.host || host.endsWith(`.${e.host}`));
  return { host, kind: match?.kind ?? "other" };
}
