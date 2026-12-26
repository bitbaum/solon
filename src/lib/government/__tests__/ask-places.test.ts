import { describe, expect, it } from "vitest";
import { likelyDealings } from "@/lib/assistant/government";
import { closestProcesses } from "../find";
import { governmentOf } from "../governments";

/** What people ask in each place, and the dealing that answers it. No AI. */
const ASKED: readonly (readonly [place: string, question: string, id: string])[] = [
  ["switzerland", "I am moving to Bern", "ch-move"],
  ["switzerland", "my landlord raised the rent", "ch-tenancy"],
  ["switzerland", "I need a new passport", "ch-passport"],
  ["switzerland", "j'ai perdu mon travail", "ch-unemployment"],
  ["switzerland", "je veux changer de caisse maladie", "ch-change-insurer"],
  ["switzerland", "Strafregisterauszug bestellen", "ch-criminal-record"],
  ["switzerland", "wo finde ich mein Pensionskassengeld", "ch-second-pillar"],
  ["switzerland", "buy a vignette", "ch-vignette"],
  ["switzerland", "my foreign diploma", "ch-diploma"],
  ["switzerland", "civilian service instead of the army", "ch-military"],
  ["switzerland", "Billag Serafe Rechnung", "ch-serafe"],
  ["switzerland", "voglio diventare svizzero", "ch-naturalisation"],
  ["switzerland", "I got a payment order", "ch-debts"],
  ["liechtenstein", "I need a passport", "li-passport"],
  ["liechtenstein", "residence permit lottery", "li-residence"],
  ["liechtenstein", "Steuererklärung", "li-tax-return"],
  ["liechtenstein", "I lost my job", "li-unemployment"],
  ["liechtenstein", "start a business", "li-business"],
  ["liechtenstein", "Zahlbefehl erhalten", "li-debts"],
  ["liechtenstein", "we are getting married", "li-marry"],
  ["liechtenstein", "register my car", "li-car"],
  ["liechtenstein", "Mietbeitrag", "li-rent-help"],
  ["liechtenstein", "Krankenkasse Prämienverbilligung", "li-premium-reduction"],
  ["zurich", "my bike was removed", "bicycle"],
  ["zurich", "divorce", "divorce"],
  ["zurich", "tax at source correction", "withholding-tax"],
  ["zurich", "I lost my wallet on the tram", "lost-property"],
  ["zurich", "learn german", "german-courses"],
  ["canton-zurich", "my child wants to go to the Gymnasium", "gymnasium"],
  ["canton-zurich", "moving to Winterthur", "ch-move"],
];

describe("what people ask, by place", () => {
  it.each(ASKED)("%s: %s → %s", (place, question, id) => {
    const government = governmentOf(place)!;
    const likely = likelyDealings(question, "en", government).map((s) => s.href!.split("/").at(-1));
    expect(likely.length ? likely : closestProcesses(question, government)).toContain(id);
  });

  // The first is shown at once, before any AI has read the question.
  it.each([
    ["liechtenstein", "I need to renew my passport, what does it cost?", "li-passport"],
    ["liechtenstein", "extend my permit", "li-permit-renewal"],
    ["switzerland", "I need to renew my passport", "ch-passport"],
    ["zurich", "renew my passport", "passport"],
    ["zurich", "extend my B permit", "residence-permit"],
    ["zurich", "how to do my taxes", "tax-return"],
  ])("%s: %s → %s first", (place, question, id) => {
    const [first] = likelyDealings(question, "en", governmentOf(place)!);
    expect(first?.href?.split("/").at(-1)).toBe(id);
  });
});
