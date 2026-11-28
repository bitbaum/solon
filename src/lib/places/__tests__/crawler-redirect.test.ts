import { describe, expect, it } from "vitest";
import { crawlerRedirect } from "../../../proxy";

const GOOGLE = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const GPT =
  "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)";
const PHONE =
  "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";

describe("crawlers and the explorer's many addresses", () => {
  it("sends a crawler to the explorer's plain address", () => {
    expect(crawlerRedirect("/places/explore", "?x=population&y=vote-6790&hl=261", GOOGLE)).toBe(
      "/places/explore",
    );
    expect(crawlerRedirect("/de/places/explore", "?sort=jobs", GPT)).toBe("/de/places/explore");
  });

  it("serves people every address, and crawlers the plain one", () => {
    expect(crawlerRedirect("/places/explore", "?x=tax&y=party-svp", PHONE)).toBeNull();
    expect(crawlerRedirect("/places/explore", "", GOOGLE)).toBeNull();
  });

  it("leaves every other page alone", () => {
    expect(crawlerRedirect("/statistics/events", "?decade=1990", GOOGLE)).toBeNull();
    expect(crawlerRedirect("/places/explore-something", "?x=1", GOOGLE)).toBeNull();
  });
});
