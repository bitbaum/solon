import { PDFDocument, StandardFonts } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { OFFICIAL_ROUTES } from "@/lib/config/law/routes";
import { buildLetter, fill, letterText, longDate, type LetterInput } from "../letter";
import { letterPdf, winAnsi, wrap } from "../letter-pdf";

const template = {
  kind: "petition" as const,
  lang: "de" as const,
  addressees: [
    {
      key: "council",
      lines: ["Rat von Testland", "Postfach", "1000 Testdorf"],
      source: { url: "https://example.test/rat", readOn: "2026-11-24" },
    },
  ],
  opening: "Gestützt auf Art. 1 ersuche ich Sie, {act} wie folgt zu ändern.",
  request: "Ich bitte Sie, die Petition zu prüfen.",
};

const input = (over: Partial<LetterInput> = {}): LetterInput => ({
  template,
  addressee: template.addressees[0]!,
  writer: { name: "  Anna   Muster ", street: "Gasse 1", town: "8004 Zürich", email: "" },
  proposal: {
    title: "Kontrolle über das Kontrollschild",
    actTitle: "Parkkartenverordnung",
    actNumber: "551.310",
    revision: 1,
    contentHash: "a".repeat(64),
    recordUrl: "https://solon.example/de/law/amendments/x",
    rationale: "Erster Absatz\nmit Umbruch.\n\nZweiter Absatz.",
    changes: [
      { status: "replaced", heading: "Art. 8", text: "1 Neuer Text." },
      { status: "repealed", heading: "Art. 9", text: "alt" },
    ],
    support: { total: 3, account: 2, signed: 1 },
  },
  day: "2026-11-24",
  ...over,
});

describe("the letter that carries a proposal", () => {
  it("addresses the authority, signs as the writer and names the act", () => {
    const letter = buildLetter(input());
    expect(letter.recipient).toEqual(["Rat von Testland", "Postfach", "1000 Testdorf"]);
    expect(letter.sender).toEqual(["Anna Muster", "Gasse 1", "8004 Zürich"]);
    expect(letter.placeAndDate).toBe("Zürich, 24. November 2026");
    expect(letter.subject).toBe("Petition: Kontrolle über das Kontrollschild");
    expect(letter.signature).toEqual(["Anna Muster"]);
    const text = letterText(letter);
    expect(text).toContain("Parkkartenverordnung (551.310) wie folgt zu ändern");
    expect(text).toContain("Art. 8 sei wie folgt zu fassen:");
    expect(text).toContain("1 Neuer Text.");
    expect(text).toContain("Art. 9 sei aufzuheben.");
    expect(text).not.toContain("alt\n");
    expect(text).toContain("Erster Absatz mit Umbruch.");
    expect(text).not.toMatch(/\{\w+\}/);
  });

  it("counts the support, says it is not an official signature, and links the record with its hash", () => {
    const text = letterText(buildLetter(input()));
    expect(text).toContain("unterstützen am 24. November 2026 3 Personen");
    expect(text).toContain("2 mit einem Konto, 1 mit eigenem Schlüssel");
    expect(text).toContain("keine amtliche Unterschriftensammlung");
    expect(text).toContain("Solon nimmt zum Inhalt nicht Stellung");
    expect(text).toContain("https://solon.example/de/law/amendments/x");
    expect(text).toContain(`sha256 ${"a".repeat(64)}`);
    const none = letterText(
      buildLetter(
        input({
          proposal: { ...input().proposal, support: { total: 0, account: 0, signed: 0 } },
        }),
      ),
    );
    expect(none).toContain("noch niemand unterstützt");
  });

  it("adds the declaration a route requires, and an initiative is titled as one", () => {
    const letter = buildLetter(
      input({
        template: {
          ...template,
          kind: "single_initiative",
          declaration: "Ich bin stimmberechtigt.",
        },
      }),
    );
    expect(letter.subject).toMatch(/^Einzelinitiative: /);
    expect(letterText(letter)).toContain("Ich bin stimmberechtigt.");
    expect(letter.fileName).toBe("einzelinitiative-2026-11-24.pdf");
  });

  it("keeps the writer's name out of the file name", () => {
    expect(buildLetter(input()).fileName).toBe("petition-2026-11-24.pdf");
  });

  it("fills placeholders and leaves unknown ones visible", () => {
    expect(fill("{a} und {b}", { a: 1 })).toBe("1 und {b}");
    expect(longDate("2026-01-05", "de")).toBe("5. Januar 2026");
  });
});

describe("the letter as a PDF", () => {
  it("writes every character the standard fonts can, and replaces the rest", () => {
    expect(winAnsi("Zürich – «Grüsse» €")).toBe("Zürich – «Grüsse» €");
    expect(winAnsi("Łódź Dvořák")).toBe("?ódz Dvorák");
    expect(winAnsi("a\tb")).toBe("a b");
  });

  it("wraps text to the line and cuts a word longer than the line", async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const lines = wrap(`kurz ${"x".repeat(400)}`, font, 11, 200);
    expect(lines[0]).toBe("kurz");
    for (const line of lines) expect(font.widthOfTextAtSize(line, 11)).toBeLessThanOrEqual(200);
    expect(lines.join("")).toBe(`kurz${"x".repeat(400)}`);
  });

  it("is a PDF, over more than one page when the letter is long", async () => {
    const long = input({
      proposal: { ...input().proposal, rationale: Array(60).fill("Ein Absatz.").join("\n\n") },
    });
    const bytes = await letterPdf(buildLetter(long), { title: "Petition" });
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBeGreaterThan(1);
  });
});

describe("every route that drafts a letter", () => {
  const withLetter = OFFICIAL_ROUTES.filter((r) => r.letter);

  it("exists, and says whom it is open to", () => {
    expect(withLetter.length).toBeGreaterThan(0);
    for (const route of withLetter) expect(route.openTo, route.key).toBeDefined();
  });

  it("has an addressee with a postal address and the page that states it", () => {
    for (const route of withLetter) {
      expect(route.letter!.addressees.length, route.key).toBeGreaterThan(0);
      for (const a of route.letter!.addressees) {
        expect(a.lines.length, route.key).toBeGreaterThanOrEqual(3);
        expect(a.lines.at(-1), route.key).toMatch(/^\d{4,5} \S/);
        expect(a.source.url, route.key).toMatch(/^https:\/\//);
        expect(a.source.readOn, route.key).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });

  it("leaves a route only voters may take with a route open to everyone beside it", () => {
    for (const route of withLetter.filter((r) => r.openTo === "voters")) {
      const fallback = withLetter.find(
        (r) => r.authority === route.authority && r.openTo === "everyone",
      );
      expect(fallback, route.key).toBeDefined();
    }
  });

  it("builds a letter with no placeholder left in it", () => {
    for (const route of withLetter) {
      for (const addressee of route.letter!.addressees) {
        const text = letterText(buildLetter({ ...input(), template: route.letter!, addressee }));
        expect(text, route.key).not.toMatch(/\{\w+\}/);
      }
    }
  });
});
