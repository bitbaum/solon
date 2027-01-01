import { describe, expect, it } from "vitest";
import { locales } from "@/i18n/routing";
import { SOUTH_OSSETIA_BUDGETS } from "@/lib/config/budgets/documents/south-ossetia";
import { LAW_AUTHORITIES } from "@/lib/config/law";
import {
  CAPACITY_SIGNALS,
  OUTSIDE_DEPENDENCIES,
  STANDING_OBSTACLES,
} from "@/lib/config/law/reform";
import { placesConfig } from "@/lib/config/places";
import { CONTESTS } from "@/lib/config/places/contested";

const known = (key: string) => LAW_AUTHORITIES.some((a) => a.key === key);

describe("the content the checks of a reform read", () => {
  it("is recorded for known authorities, every line with a source and a day it was read", () => {
    const lines = [
      ...Object.entries(OUTSIDE_DEPENDENCIES),
      ...Object.entries(STANDING_OBSTACLES),
    ].flatMap(([authority, rows]) => rows.map((row) => ({ authority, row })));
    expect(lines.length).toBeGreaterThan(0);
    for (const { authority, row } of lines) {
      expect(known(authority), authority).toBe(true);
      expect(row.sources.length, row.key).toBeGreaterThan(0);
      for (const source of row.sources) {
        expect(source.url, row.key).toMatch(/^https:\/\//);
        expect(source.readOn, row.key).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
      for (const locale of locales) expect(row.text[locale], `${row.key} ${locale}`).toBeTruthy();
    }
  });

  it("lists standing obstacles only for places more than one authority holds to be its own", () => {
    for (const authority of Object.keys(STANDING_OBSTACLES)) {
      expect(
        CONTESTS.some((c) => c.sides.some((s) => s.lawAuthority === authority)),
        authority,
      ).toBe(true);
    }
  });

  it("states the aid figures the held budget document states, and no others", () => {
    const [executed] = SOUTH_OSSETIA_BUDGETS;
    const aid = executed!.lines.filter(
      (l) => l.side === "revenue" && l.origin === "received" && l.code.startsWith("201 "),
    );
    const text = OUTSIDE_DEPENDENCIES.rso!.find((d) => d.key === "budget-aid")!.text;
    const printed = (n: number) =>
      n.toLocaleString("en", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    expect(aid).toHaveLength(2);
    for (const line of aid) expect(text.en).toContain(printed(line.amount));
    expect(text.en).toContain(printed(executed!.totals.revenue!));
    const share = Math.round(
      (100 * aid.reduce((sum, l) => sum + l.amount, 0)) / executed!.totals.revenue!,
    );
    expect(text.en).toContain(`${share} of every 100`);
    // Every language carries the same three amounts and the share, whatever separators it prints.
    const digits = (s: string) => s.replace(/[^\d]/g, "");
    for (const locale of locales) {
      for (const n of [...aid.map((l) => l.amount), executed!.totals.revenue!]) {
        expect(digits(text[locale]!), locale).toContain(digits(printed(n)));
      }
      expect(text[locale], locale).toContain(String(share));
    }
  });

  it("names capacity signals in every language, with words to find and metrics the registry knows", () => {
    const metrics = new Set(placesConfig.metrics.map((m) => m.key));
    expect(new Set(CAPACITY_SIGNALS.map((s) => s.key)).size).toBe(CAPACITY_SIGNALS.length);
    for (const signal of CAPACITY_SIGNALS) {
      for (const locale of locales) expect(signal.label[locale], signal.key).toBeTruthy();
      expect(Object.values(signal.words).flat().length, signal.key).toBeGreaterThan(0);
      for (const metric of signal.metrics) expect(metrics.has(metric), metric).toBe(true);
    }
  });
});
