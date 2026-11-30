import { formatMoney, waitlistTiers } from "@bitbaum/paykit/plans";
import { describe, expect, it } from "vitest";
import { PLAN_IDS, TIERS } from "@/lib/config/plans";
import de from "../../../../messages/de.json";
import en from "../../../../messages/en.json";
import fr from "../../../../messages/fr.json";
import it_ from "../../../../messages/it.json";
import ru from "../../../../messages/ru.json";

describe("what Solon offers", () => {
  it("has each tier once, in the order the page shows them", () => {
    expect(TIERS.map((tier) => tier.id)).toEqual([...PLAN_IDS]);
  });

  it("gives away the free tier and sells nothing yet", () => {
    const free = TIERS.find((tier) => tier.id === "free")!;
    expect(free.access).toBe("open");
    expect(free.price?.amount).toBe(0);
    // No payment account exists: a tier marked `checkout` would offer a button that cannot charge.
    expect(TIERS.some((tier) => tier.access === "checkout")).toBe(false);
    expect(waitlistTiers(TIERS)).toEqual(["plus", "pro", "organization"]);
  });

  it("prices every paid tier above the one before it, in one currency", () => {
    const paid = TIERS.filter((tier) => tier.access === "waitlist");
    expect(new Set(paid.map((tier) => tier.price?.currency))).toEqual(new Set(["CHF"]));
    const amounts = paid.map((tier) => tier.price!.amount);
    expect(amounts).toEqual([...amounts].sort((a, b) => a - b));
    expect(amounts.every((amount) => amount > 0)).toBe(true);
    expect(formatMoney(paid[0]!.price!, "de")).toMatch(/12/);
  });

  it("gives the dearer reader tier more of the stronger model", () => {
    const of = (id: string) => TIERS.find((tier) => tier.id === id)!.strongAnswers!;
    expect(of("pro")).toBeGreaterThan(of("plus"));
  });

  it("has every tier's words in all five languages, with the same number of lines", () => {
    for (const messages of [en, de, fr, it_, ru]) {
      for (const id of PLAN_IDS) {
        const words = messages.Pricing.tiers[id];
        expect(words.name).toBeTruthy();
        expect(words.tagline).toBeTruthy();
        expect(Object.keys(words.features)).toEqual(Object.keys(en.Pricing.tiers[id].features));
      }
    }
  });

  it("names the monthly answers where a tier has them, and only there", () => {
    for (const messages of [en, de, fr, it_, ru]) {
      for (const tier of TIERS) {
        const lines = Object.values(messages.Pricing.tiers[tier.id].features).join(" ");
        expect(lines.includes("{answers}")).toBe(tier.strongAnswers !== undefined);
      }
    }
  });
});
