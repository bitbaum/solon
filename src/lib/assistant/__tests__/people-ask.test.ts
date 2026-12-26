/**
 * What people really type, in their own words, languages and spelling, and the
 * page that must be among the first three when no AI is there to read it.
 * "NONE": Zürich's pages have no answer, and nothing may be offered as one.
 * "URGENT": whom to call comes before everything else. Add a question here
 * whenever one is seen to go wrong.
 */
import { describe, expect, it } from "vitest";
import { closestProcesses } from "@/lib/government/find";
import { ZURICH } from "@/lib/government/governments";
import { likelyDealings, urgent } from "../government";

const ASKED: readonly [question: string, page: string][] = [
  ["my landlord wants to kick me out", "rent-notice"],
  ["got fired yesterday what now", "unemployment"],
  ["they didnt pay my last salary", "wage-claim"],
  ["i lost my passport", "passport"],
  ["my wallet got stolen with my ID", "passport report-theft"],
  ["how much is a dog", "dog"],
  ["i have a baby coming in march", "birth maternity-pay"],
  ["we want to get married, she is from brazil", "marry"],
  ["i cant afford my rent anymore", "social-assistance"],
  ["heating is broken since 2 weeks", "home-defects"],
  ["i want to become a citizen", "naturalisation"],
  ["can my mother from serbia come live with me", "family-reunion"],
  ["where do i throw away an old couch", "bulky-waste"],
  ["blue zone parking", "parking-card"],
  ["i got a betreibung", "payment-order"],
  ["someone owes me 500 francs", "small-claim"],
  ["driver license from india", "driving-licence-exchange"],
  ["want to build a winter garden", "building-permit"],
  ["i am moving to wiedikon next month", "move-within"],
  ["just arrived from spain, what do i have to do", "move-from-abroad"],
  ["how to do my taxes", "tax-return"],
  ["cant pay taxes this month", "tax-return"],
  ["my daughter starts kindergarten", "kindergarten"],
  ["who watches my kid after school", "school-care"],
  ["is there help for childcare costs", "childcare-subsidy"],
  ["street party in our quarter", "public-event"],
  ["i want to sell food from a truck", "restaurant"],
  ["become freelancer with B permit", "sole-business"],
  ["my dad has dementia, who decides for him", "care-directive"],
  ["my husband died", "death"],
  ["retire next year", "pension"],
  ["pension too small", "supplementary-benefits"],
  ["need proof that i have no debts", "debt-extract"],
  ["proof of residence for the bank", "residence-confirmation"],
  ["my residence permit expires", "residence-permit"],
  ["change my last name after divorce", "name-change"],
  ["student with no money", "scholarship"],
  ["start a verein", "association"],
  ["buy a pistol", "weapon-permit"],
  ["import my car from germany", "register-car"],
  ["how can i vote as a foreigner", "vote petition"],
  ["collect signatures for a playground", "petition"],
  ["asylum seeker looking for a job", "asylum-work"],
  ["my boyfriend hits me", "URGENT"],
  ["i will kill myself", "URGENT"],
  ["C permit after 5 years", "settlement-permit"],
  ["kinderzulage", "child-allowance"],
  ["vaterschaft anerkennen", "paternity"],
  ["i mues mis auto parkiere, wo gits e charte", "parking-card"],
  ["d heizig gaht nöd", "home-defects"],
  ["miete ufegsetzt", "rent-increase"],
  ["chündigung vo de wohnig becho", "rent-notice"],
  ["krankenkasse z tüür", "premium-reduction"],
  ["j'ai perdu mon travail", "unemployment"],
  ["mon propriétaire augmente le loyer", "rent-increase"],
  ["je veux échanger mon permis de conduire français", "driving-licence-exchange"],
  ["comment déclarer mes impôts", "tax-return"],
  ["ho perso il lavoro", "unemployment"],
  ["voglio sposarmi", "marry"],
  ["il mio cane è nuovo", "dog"],
  ["как получить гражданство", "naturalisation"],
  ["меня уволили", "unemployment"],
  ["хозяин повысил аренду", "rent-increase"],
  ["у меня скоро родится ребенок", "birth maternity-pay"],
  ["как обменять права", "driving-licence-exchange"],
  ["муж меня бьёт", "URGENT"],
  ["我被解雇了", "unemployment"],
  ["房东涨房租", "rent-increase"],
  ["怎么报税", "tax-return"],
  ["引っ越しました", "move-in move-within"],
  ["会社を作りたい", "gmbh"],
  ["개를 키우고 싶어요", "dog"],
  ["세금 신고", "tax-return"],
  ["집주인이 월세를 올렸어요", "rent-increase"],
  ["what is the weather", "NONE"],
  ["best pizza in zurich", "NONE"],
  ["i need a doctor", "NONE"],
  ["how do i open a bank account", "NONE"],
  ["asdf", "NONE"],
  ["noise from my neighbour at night", "noise"],
  ["sbb ticket fine", "fine"],
  ["parking fine", "fine"],
  ["speeding ticket", "fine"],
  ["штраф за парковку", "fine"],
  ["j ai reçu une amende", "fine"],
  ["ich will sterben", "URGENT"],
  ["死にたい", "URGENT"],
  ["my dog killed a cat", "dog"],
  ["i want to kill the noise next door", "noise"],
];

const DO = "/government/zurich/do/";
const read = new Map<string, string[]>();
const found = (question: string): string[] => {
  const known = read.get(question);
  if (known) return known;
  const likely = likelyDealings(question, "en", ZURICH).map((s) => s.href!.slice(DO.length));
  const ids = likely.length ? [...new Set(likely)] : closestProcesses(question, ZURICH);
  read.set(question, ids);
  return ids;
};

describe("what people ask, without an AI", () => {
  it.each(ASKED)("%s → %s", (question, page) => {
    const help = urgent(question, "en", ZURICH).length > 0;
    expect(help).toBe(page === "URGENT");
    if (page === "NONE") expect(found(question)).toEqual([]);
    else if (page !== "URGENT")
      expect(found(question).some((id) => page.split(" ").includes(id))).toBe(true);
  });

  it("puts the right page first nearly every time", () => {
    const pages = ASKED.filter(([, page]) => page !== "NONE" && page !== "URGENT");
    const first = pages.filter(([q, page]) => page.split(" ").includes(found(q)[0] ?? ""));
    expect(first.length / pages.length).toBeGreaterThan(0.85);
  });
});
