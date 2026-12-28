import { describe, expect, it } from "vitest";
import {
  cleanAsks,
  cleanLine,
  codeFrom,
  codeIn,
  codeSaid,
  looksOfficial,
  matching,
  showCode,
  workDomain,
} from "../rules";
import { wishIn, wishPath } from "../wish";

describe("codes", () => {
  it("are eight clear letters, passing over bytes that would favour some", () => {
    const code = codeFrom([255, 254, 0, 1, 2, 3, 4, 5, 6, 30]);
    expect(code).toBe("2345678Z");
    expect(showCode(code)).toBe("2345-678Z");
    expect(() => codeFrom([255, 1])).toThrow();
  });
  it("are read however they are typed, or from the whole address", () => {
    for (const typed of [
      "abcd-2345",
      " ABCD 2345 ",
      "ＡＢＣＤ2345",
      "https://x.example/de/certificates/ABCD2345?new=1",
    ])
      expect(codeIn(typed)).toBe("ABCD2345");
    for (const typed of ["", "ABCD-234", "ABCD-2340", "ABCD-23456"])
      expect(codeIn(typed)).toBeNull();
  });
  it("are found in a sentence, and an ordinary word is none", () => {
    expect(codeSaid("Is ABCD-2345 real?")).toBe("ABCD2345");
    expect(codeSaid("abcd 2345")).toBe("ABCD2345");
    for (const said of ["Teachers", "I teach 12 teachers", "XABCD-2345"])
      expect(codeSaid(said)).toBeNull();
  });
});

describe("what people write", () => {
  it("is one visible line", () => {
    expect(cleanLine("  Anna\u202e \n Muster ")).toBe("Anna Muster");
    expect(cleanLine(" -- ")).toBeNull();
    expect(cleanLine("a".repeat(121))).toBeNull();
  });
  it("is a list whatever sign each line starts with, and keeps numbers that belong to it", () => {
    expect(cleanAsks("- paint a wall\n\n2) clean up\n3 walls in a day\n- paint a wall")).toEqual([
      "paint a wall",
      "clean up",
      "3 walls in a day",
    ]);
    expect(cleanAsks(" \n - ")).toBeNull();
    expect(cleanAsks(Array.from({ length: 13 }, (_, i) => `thing ${i}`).join("\n"))).toBeNull();
  });
  it("does not pass for an authority", () => {
    for (const name of [
      "Stadt Zürich",
      "Kanton Zug",
      "City of Vaduz",
      "Eidgenössisches Amt",
      "Zurich Police",
    ])
      expect(looksOfficial(name), name).toBe(true);
    for (const name of ["Maler Stadtmann", "Anna Muster", "Policelli Bau"])
      expect(looksOfficial(name), name).toBe(false);
  });
});

it("a firm is known only by a confirmed address that not everybody can open", () => {
  expect(workDomain("a@Maler-Muster.ch", true)).toBe("maler-muster.ch");
  expect(workDomain("a@maler-muster.ch", false)).toBeNull();
  for (const email of ["a@gmail.com", "a@hotmail.fr", "a@yahoo.co.uk", "a@bluewin.ch", null])
    expect(workDomain(email, true)).toBeNull();
});

describe("what somebody wants", () => {
  it("is told by the words alone where no model answers", () => {
    expect(wishIn("I want to give certificates to painters")).toBe("give");
    expect(wishIn("Ich möchte Zertifikate ausstellen")).toBe("give");
    expect(wishIn("Give me a certificate")).toBe("get");
    expect(wishIn("Ist dieses Zertifikat echt?")).toBe("check");
    expect(wishIn("Я хочу выдавать сертификаты")).toBe("give");
    expect(wishIn("我想验证证书认证")).toBe("check");
  });
  it("is not about the state's own certificates", () => {
    expect(wishIn("How do I get a birth certificate?")).toBeNull();
    expect(wishIn("I need a certificate of residence")).toBeNull();
    expect(wishIn("How do I pay my taxes?")).toBeNull();
  });
  it("leads to the screen with what was said", () => {
    expect(wishPath({ want: "check", code: "ABCD2345" })).toBe("/certificates/ABCD2345");
    expect(wishPath({ want: "get", what: "Wände & Türen" })).toBe(
      "/certificates/get?q=W%C3%A4nde%20%26%20T%C3%BCren",
    );
  });
});

it("finds a title by words that begin alike", () => {
  expect(matching("ich will malen", "Malerei an Wänden")).toBe(false);
  expect(matching("painting", "Paint a wall")).toBe(true);
  expect(matching("Computer reparieren", "Reparatur von Velos")).toBe(true);
  expect(matching("cooking", "Paint a wall")).toBe(false);
});
