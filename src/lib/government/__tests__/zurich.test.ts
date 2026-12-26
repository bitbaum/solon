import { describe, expect, it } from "vitest";
import { NEEDED_OFFICES } from "../needs";
import { mailtoFor, officeLetter, whereItStands } from "../letter";
import { closestProcesses, findIn } from "../find";
import { ZURICH } from "../governments";
import {
  everydayOffice,
  officeBySlug,
  officesByLevel,
  servicesByTopic,
  servicesOf,
  ZURICH_OFFICES,
  ZURICH_SERVICES,
} from "../offices";
import { PROCESSES } from "@/lib/config/services/zurich/processes";
import { EVERYDAY_WORDS } from "@/lib/config/services/zurich/processes/everyday-words";
import { SERVICE_TITLES_EN } from "@/lib/config/services/zurich/titles-en";

const titles = (need: string, locale = "en") => {
  const found = findIn(ZURICH, need, locale);
  return [
    ...found.tasks.map((t) => t.title),
    ...found.services.map((s) => `${s.title} ${s.official ?? ""}`),
    ...found.offices.map((o) => o.name),
  ].join(" | ");
};

describe("Zürich's authorities", () => {
  it("gives every office one address and every link a safe one", () => {
    expect(new Set(ZURICH_OFFICES.map((o) => o.slug)).size).toBe(ZURICH_OFFICES.length);
    for (const o of ZURICH_OFFICES) {
      expect(o.slug).toMatch(/^[a-z0-9-]+$/);
      const urls = [
        o.website,
        o.source,
        ...(o.filing ?? []).flatMap((f) => [f.channelUrl, f.addressUrl]),
      ];
      for (const url of urls) if (url) expect(url).toMatch(/^https:\/\//);
    }
    for (const s of ZURICH_SERVICES) for (const l of s.links) expect(l.url).toMatch(/^https:\/\//);
  });

  it("names every service in English", () => {
    expect(ZURICH_SERVICES.filter((s) => !SERVICE_TITLES_EN[s.id]).map((s) => s.title)).toEqual([]);
  });

  it.each([
    ["I need a passport", /Pass/],
    ["dog tax", /Hundesteuer|Hundeabgabe/],
    ["building permit", /Baubewilligung|building/i],
    ["I want to apply for social assistance", /Sozialhilfe/],
    ["order a birth certificate", /Geburt/],
    ["my landlord raised the rent", /Schlichtungsbehörde in Miet/],
    ["rent increase", /Schlichtungsbehörde in Miet/],
    ["Ich möchte meinen Hund anmelden", /Stadtpolizei/],
    ["parking card", /Parkkarte/],
    ["childcare subsidy", /childcare/i],
    ["report a pothole", /Züri wie neu/],
    ["Betreibungsregisterauszug", /Betreibungsregister/],
    ["Migrationsamt", /Migrationsamt/],
    ["unemployment", /Amt für Arbeit/],
    ["driving licence", /Strassenverkehrsamt/],
    ["residence permit", /Migrationsamt/],
    ["my taxes", /Steueramt/],
    ["I was fired", /Arbeitsgericht/],
  ])("finds the way in for %s", (need, expected) => {
    expect(titles(need)).toMatch(expected);
  });

  it.each([
    ["childcare subsidy", "childcare-subsidy"],
    ["my landlord raised the rent", "rent-increase"],
    ["Mietzinserhöhung", "rent-increase"],
    ["I lost my job", "unemployment"],
    ["Kündigung Wohnung", "rent-notice"],
    ["baby", "birth"],
    ["dog tax", "dog"],
    ["building permit", "building-permit"],
    ["Hund anmelden", "dog"],
    ["health insurance", "health-insurance"],
    ["get married", "marry"],
    ["become a swiss citizen", "naturalisation"],
    ["foreign driving licence", "driving-licence-exchange"],
    ["Zahlungsbefehl", "payment-order"],
    ["mould in my flat", "home-defects"],
  ])("shows how %s is done, step by step", (need, id) => {
    expect(findIn(ZURICH, need, "en").tasks.map((t) => t.id)).toContain(id);
  });

  it("sends a need only to offices that exist", () => {
    expect(NEEDED_OFFICES.filter((slug) => !officeBySlug(slug))).toEqual([]);
  });

  it("answers nothing with nothing", () => {
    expect(findIn(ZURICH, "how do I", "en")).toEqual({
      events: [],
      tasks: [],
      services: [],
      offices: [],
    });
  });

  it("knows who hears a tenant and a worker first", () => {
    expect(everydayOffice("tenancy-board")?.phone).toBeTruthy();
    expect(everydayOffice("labour-court")?.phone).toBeTruthy();
  });

  it("joins an office with its services, and lists offices and topics", () => {
    const withServices = ZURICH_OFFICES.filter((o) => servicesOf(o).length > 0);
    expect(withServices.length).toBeGreaterThan(20);
    expect(officeBySlug("nobody")).toBeNull();
    expect(officesByLevel().every((l) => l.offices.length > 5)).toBe(true);
    expect(servicesByTopic("en").length).toBeGreaterThan(5);
  });
});

describe("a letter to an office", () => {
  const letter = officeLetter({
    recipient: ["Amt", "8000 Zürich"],
    writer: { name: " A  B ", street: "Weg 1", town: "8004 Zürich", email: "" },
    subject: "Frage & Bitte",
    text: "Eins.\n\nZwei.",
    day: "2026-12-25",
  });
  it("keeps the writer's words and the office's form", () => {
    expect(letter.placeAndDate).toBe("Zürich, 25. Dezember 2026");
    expect(letter.body.map((b) => b.text).slice(1, 3)).toEqual(["Eins.", "Zwei."]);
    expect(letter.sender).toEqual(["A B", "Weg 1", "8004 Zürich"]);
  });
  it("asks where something sent stands, naming it and the day", () => {
    const { subject, text } = whereItStands("Baubewilligung", "2027-01-03");
    expect(subject).toBe("Stand des Verfahrens: Baubewilligung");
    expect(text).toContain("Am 3. Januar 2027");
  });
  it("escapes what goes into an email link", () => {
    expect(mailtoFor("amt@example.ch", "Frage & Bitte", letter)).toContain(
      "subject=Frage%20%26%20Bitte",
    );
  });
});

describe("the closest processes, for when no model reads the sentence", () => {
  it.each([
    ["i wanna start driving a car. i have status n.", "learner-permit"],
    ["my mum died, what do I do", "death"],
    ["can I get a dog", "dog"],
    ["I can't pay my health insurance", "premium-reduction"],
    ["how do I become swiss, 8 years here with a C permit", "naturalisation"],
    ["I want to bring my wife and family here", "family-reunion"],
    ["my landlord raised the rent", "rent-increase"],
    ["schimmel in der wohnung, vermieter macht nichts", "home-defects"],
    ["mein chef zahlt meinen lohn nicht", "wage-claim"],
    ["Можно ли мне открыть кафе с разрешением F?", "restaurant"],
    ["У меня умерла мама, что делать?", "death"],
    ["Puis-je ouvrir un café avec un permis F ?", "restaurant"],
    ["Mon employeur ne paie pas mon salaire", "wage-claim"],
    ["C'è muffa nel mio appartamento", "home-defects"],
    ["Vorrei prendere la patente", "learner-permit"],
    ["我想开一家咖啡馆", "restaurant"],
    ["犬を飼いたいのですが", "dog"],
    ["결혼하려면 무엇이 필요한가요?", "marry"],
  ])("%s", (question, id) => {
    expect(closestProcesses(question, ZURICH)).toContain(id);
  });

  it("has words in other languages only for dealings that exist", () => {
    const ids = new Set(PROCESSES.map((p) => p.id));
    expect(Object.keys(EVERYDAY_WORDS).filter((id) => !ids.has(id))).toEqual([]);
  });

  it("guesses nothing where no word fits", () => {
    expect(closestProcesses("Какая сегодня погода?", ZURICH)).toEqual([]);
    expect(closestProcesses("zzqx qqq", ZURICH)).toEqual([]);
  });
});
