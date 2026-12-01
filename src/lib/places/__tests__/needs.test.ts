import { describe, expect, it } from "vitest";
import { NEEDS, needHref } from "../needs";
import en from "../../../../messages/en.json";
import ru from "../../../../messages/ru.json";

describe("what a person can get done from a place's page", () => {
  it("opens a case in Causius with the problem and the place chosen", () => {
    expect(needHref("rent-increase", "de", "CH-ZH")).toBe(
      "https://causius.orangecat.ch/de/matters?workflow=rent-increase&in=CH-ZH",
    );
  });

  it("leaves the place out when Causius does not know it, and asks there", () => {
    expect(needHref("dismissal", "fr", null)).toBe(
      "https://causius.orangecat.ch/fr/matters?workflow=dismissal",
    );
  });

  it("sends a reader in a language Causius does not have to its English", () => {
    expect(needHref("own-account", "ru", "CH")).toMatch(/\/en\/matters\?/);
  });

  it("names every problem in every language", () => {
    for (const messages of [en, ru])
      for (const need of NEEDS) expect(messages.Places.needs.items[need]).toBeTruthy();
  });
});
