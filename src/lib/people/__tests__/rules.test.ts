import { describe, expect, it } from "vitest";
import { PROFILES_PER_ACCOUNT, ownerTags, retiredHandle } from "../owner";
import { BIO_MAX, NAME_MAX, cleanBio, cleanName, handleFrom, handleProblem } from "../rules";

describe("whose profile is whose", () => {
  it("gives every profile of one person a tag of its own, and no two people a tag in common", () => {
    const one = ownerTags("account-1");
    const two = ownerTags("account-2");
    expect(one).toHaveLength(PROFILES_PER_ACCOUNT);
    expect(new Set([...one, ...two]).size).toBe(2 * PROFILES_PER_ACCOUNT);
    expect(ownerTags("account-1")).toEqual(one);
  });

  it("says nothing of the account or the address in what is stored", () => {
    expect(ownerTags("account-1").join()).not.toContain("account-1");
    expect(retiredHandle("bernardo-soares")).toMatch(/^~[0-9a-f]{64}$/);
  });
});

describe("what a profile may be called", () => {
  it("keeps a name in any script as one visible line", () => {
    expect(cleanName("  Álvaro\n de  Campos ")).toBe("Álvaro de Campos");
    expect(cleanName("Коста Хетагуров")).toBe("Коста Хетагуров");
    expect(cleanName("می\u200cرود")).toBe("می\u200cرود");
  });

  it("takes out what would turn a line around, and refuses what cannot be seen", () => {
    expect(cleanName("abc\u202Ecba")).toBe("abc cba");
    expect(cleanName("\u200b \u2060")).toBeNull();
    expect(cleanName("...")).toBeNull();
    expect(cleanName("a".repeat(NAME_MAX + 1))).toBeNull();
  });

  it("keeps paragraphs in the words about oneself, up to the limit", () => {
    expect(cleanBio("One.\r\n\r\n\r\n\r\nTwo. ")).toBe("One.\n\nTwo.");
    expect(cleanBio("a".repeat(BIO_MAX + 1))).toBeNull();
  });
});

describe("a profile's address", () => {
  it("is made from the name, and is empty for a name without Latin letters", () => {
    expect(handleFrom("Álvaro de Campos")).toBe("alvaro-de-campos");
    expect(handleFrom("Коста")).toBe("");
    expect(handleFrom("a".repeat(40))).toHaveLength(30);
  });

  it("reads one way only, and never speaks for the site", () => {
    expect(handleProblem("ricardo-reis")).toBeNull();
    for (const bad of ["ab", "A-b-c", "-abc", "a--b", "~abc", "аbc", "a".repeat(31)])
      expect(handleProblem(bad), bad).toBe("handleShape");
    expect(handleProblem("admin")).toBe("handleReserved");
  });
});
