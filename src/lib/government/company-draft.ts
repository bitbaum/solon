"use client";

/**
 * What somebody typed to found their business, kept in their own browser so a
 * closed page or a flat battery costs nothing. It never leaves the device.
 */
import { deviceStore } from "@/lib/device-store";
import type { Founder } from "./company";

export interface CompanyDraft {
  name: string;
  purpose: string;
  seat: string;
  street: string;
  town: string;
  careOf: string;
  bank: string;
  from: string;
  jointly: boolean;
  noAudit: boolean;
  half: boolean;
  founders: Founder[];
}
export const NO_FOUNDER: Founder = {
  firm: false,
  name: "",
  origin: "",
  home: "",
  born: "",
  pays: "",
  runs: true,
  resident: true,
};
export const NO_DRAFT: CompanyDraft = {
  name: "",
  purpose: "",
  seat: "Zürich",
  street: "",
  town: "",
  careOf: "",
  bank: "",
  from: "",
  jointly: false,
  noAudit: true,
  half: false,
  founders: [NO_FOUNDER],
};
export const MOST_FOUNDERS = 10;

/** Only what has the shape of ours; the rest as if it had not been typed. */
function like<T extends object>(empty: T, saved: unknown): T {
  const said = (saved && typeof saved === "object" ? saved : {}) as Record<string, unknown>;
  return Object.fromEntries(
    Object.entries(empty).map(([key, value]) => {
      const v = said[key];
      const fits = typeof v === typeof value && !(typeof v === "string" && v.length > 800);
      return [key, fits ? v : value];
    }),
  ) as T;
}
/** What was stored; null where there is nothing. Pure. */
export function readDraft(json: string | null | undefined): CompanyDraft | null {
  if (!json) return null;
  try {
    const saved = JSON.parse(json) as { founders?: unknown };
    const founders = Array.isArray(saved.founders) ? saved.founders.slice(0, MOST_FOUNDERS) : [];
    return {
      ...like(NO_DRAFT, { ...saved, founders: NO_DRAFT.founders }),
      founders: founders.length ? founders.map((f) => like(NO_FOUNDER, f)) : NO_DRAFT.founders,
    };
  } catch {
    return null;
  }
}

const store = deviceStore("solon.founding");
export const useDraftText = store.useText;
export const saveDraft = (draft: CompanyDraft) => store.write(JSON.stringify(draft));
export const clearDraft = () => store.write(null);
