import { describe, expect, it } from "vitest";
import { READY } from "@/lib/config/services/ready";
import { governmentOf, processById } from "../governments";
import { READY_FORMS, readyFor, readyIn, readySaid } from "../ready";
import { readyMailto, readyMessage, readyText } from "../ready-text";

const zurich = governmentOf("zurich")!;
const vaduz = governmentOf("vaduz")!;
const said = (words: string, where = zurich) => readySaid(words, where, "en")?.id ?? null;

describe("one sentence is enough", () => {
  it("knows its own examples, in English and German", () => {
    for (const ready of READY)
      for (const words of [ready.example.en, ready.example.de!]) {
        const where = ready.place || !ready.law.ch ? vaduz : zurich;
        expect(said(words, where), words).toBe(ready.id);
      }
  });
  it.each([
    ["my heating is broken", "repair"],
    ["there's mould in the bathroom and nobody does anything", "repair"],
    ["le chauffage ne marche pas", "repair"],
    ["у меня не работает отопление", "repair"],
    ["the neighbours have a loud party every friday", "noisy-neighbour"],
    ["my landlord won't give my deposit back", "deposit"],
    ["ich brauche ein Zwischenzeugnis", "reference"],
    ["I haven't been paid for october", "wages"],
    ["I got fired, why?", "why-dismissed"],
    ["Ich habe einen Zahlungsbefehl bekommen", "payment-order"],
  ])("%s", (words, id) => expect(said(words)).toBe(id));
  it.each([
    "I want to work in Zürich",
    "how do I pay my taxes?",
    "I need a passport",
    "I want to open a restaurant",
    "how much is the heating allowance?",
    "I lost my job",
    "Ich ziehe um",
    "I want to start a company",
    "my window faces the street, may I put up a flag?",
  ])("leaves this to the assistant: %s", (words) => expect(said(words)).toBeNull());
});

describe("the right law for the place", () => {
  it("names each country's own article, and offers nothing where none was read", () => {
    expect(readySaid("my heating is broken", zurich, "en")!.text).toContain("Art. 259a OR");
    expect(readySaid("my heating is broken", vaduz, "en")!.text).toContain("§ 1090 Art. 20 ABGB");
    expect(said("I got a payment order", vaduz)).toBeNull();
    expect(said("I need proof of residence for my bank")).toBeNull();
    expect(said("I need proof of residence for my bank", vaduz)).toBe("vaduz-residence");
  });
  it("leaves no placeholder but those the browser fills", () => {
    for (const ready of READY)
      for (const where of [zurich, vaduz]) {
        const view = readySaid(ready.example.en, where, "de");
        if (!view) continue;
        const text = readyText(view, { what: "$& Heizung", today: "2026-12-28" });
        expect(text).not.toMatch(/[{}]/);
        expect(text).toContain("$& Heizung");
      }
  });
});

it("belongs to dealings that exist, and is found from the card of one", () => {
  for (const id of READY.flatMap((r) => r.dealings ?? []))
    expect(processById(id), id).not.toBeNull();
  expect(readyFor("home-defects", zurich, "en")?.id).toBe("repair");
  expect(readyIn([{ href: "/government/zurich/do/wage-claim" }], zurich, "en").ready?.id).toBe(
    "wages",
  );
  expect(readyIn([{ href: "/government/zurich/do/passport" }], zurich, "en")).toEqual({});
  expect(readyIn([], null, "en")).toEqual({});
});

it("is ready to go: greeting, a day, a name, and a mail that holds all of it", () => {
  const view = readySaid("my heating is broken", zurich, "en")!;
  const body = readyText(view, { what: "Die Heizung ist kaputt.", today: "2026-12-28" });
  expect(body).toContain("7. Januar 2027");
  const message = readyMessage(body, "Anna Muster");
  expect(message).toMatch(/^Guten Tag\n\n/);
  expect(message).toMatch(/Freundliche Grüsse\nAnna Muster$/);
  const mail = new URL(readyMailto("haus@example.ch", view.subject, message));
  expect(mail.pathname).toBe("haus@example.ch");
  expect(mail.searchParams.get("body")!.replace(/\r\n/g, "\n")).toBe(message);
  expect(readyMailto("", "x", "y")).toBe("mailto:?subject=x&body=y");
});

it("asks a model for the person's own facts only", () => {
  expect(READY_FORMS).toHaveLength(READY.length);
  for (const form of READY_FORMS) expect(form.fields.map((f) => f.name)).toEqual(["what"]);
});
