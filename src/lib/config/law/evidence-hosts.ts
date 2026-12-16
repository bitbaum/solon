/**
 * The hosts whose links a law draft marks as "Source". A host matches itself
 * and its subdomains, nothing else. Every other link still shows its host.
 */
export type EvidenceKind = "nerd" | "diplodoctor" | "official" | "other";

export const EVIDENCE_HOSTS: readonly { host: string; kind: Exclude<EvidenceKind, "other"> }[] = [
  { host: "nerd.orangecat.ch", kind: "nerd" },
  { host: "diplodoctor.orangecat.ch", kind: "diplodoctor" },
  // admin.ch covers bfs, bag and fedlex; zh.ch covers statistik.zh.ch.
  { host: "admin.ch", kind: "official" },
  { host: "zh.ch", kind: "official" },
  { host: "opendata.swiss", kind: "official" },
  { host: "who.int", kind: "official" },
  { host: "europa.eu", kind: "official" },
  { host: "unodc.org", kind: "official" },
];
