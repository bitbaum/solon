import { describe, expect, it } from "vitest";
import { both } from "../../find";
import { germanIdeas } from "../../glossary";
import { everydayOf } from "../everyday";

describe("everyday questions", () => {
  it.each([
    ["My landlord in Zurich raised my rent. How long do I have to contest it?", "270b"],
    ["Mein Vermieter hat die Miete erhöht, was kann ich tun?", "270b"],
    ["Mon propriétaire a augmenté le loyer", "270b"],
    ["Il padrone ha aumentato l'affitto", "270b"],
    ["How much notice must I give to leave my flat?", "266c"],
    ["Kann ich die Kündigung meiner Wohnung anfechten?", "273"],
    ["What is my notice period at work?", "335c"],
    ["I was fired while sick", "336c"],
    ["Can I sublet my flat on Airbnb?", "262"],
    ["Schimmel in der Wohnung", "259a"],
    ["I got a payment order, what now?", "74"],
    ["How many days of holiday does my employer owe me?", "329a"],
  ])("%s", (question, article) => {
    expect(everydayOf(question)?.refs.map((r) => r.article)).toContain(article);
  });

  it.each([
    "Is LSD legal in Zürich?",
    "How do I found a company?",
    "What are the current laws on parental custody?",
    "Can I build a house on farmland?",
  ])("leaves %s to the search", (question) => {
    expect(everydayOf(question)).toBeNull();
  });
});

describe("English words in German law", () => {
  it("reads phrases before their words", () => {
    expect(germanIdeas("Do I need a building permit?")).toEqual([["Baubewilligung"]]);
    expect(germanIdeas("rent increase")).toEqual([["Mietzinserhöhung", "Mietzins"]]);
    expect(germanIdeas("Baubewilligung")).toEqual([]);
    expect(germanIdeas("a different parenthesis")).toEqual([]);
  });
  it("takes turns between two lists and repeats nothing", () => {
    expect(both([1, 2, 3], [2, 4], 4, String)).toEqual([1, 2, 4, 3]);
  });
});
