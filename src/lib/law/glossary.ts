/**
 * Everyday words and the words Swiss German law and offices use for them.
 *
 * Someone in Zürich types "building permit" or "dog tax"; the law says
 * Baubewilligung, the city says Hundeabgabe, and no search for the typed words
 * finds either. This is a short list of what people ask about most, read
 * without a model, so it costs nothing and answers the same way every time.
 * It only widens a search; what is found is still the published text.
 *
 * Phrases before their words: "notice period" is one idea, not "notice" and
 * "period". Each entry is one idea with the words German has for it.
 */
const IDEAS: readonly [english: readonly string[], german: readonly string[]][] = [
  [
    ["rent increase", "rent rise", "raise the rent", "raised my rent", "higher rent"],
    ["Mietzinserhöhung", "Mietzins"],
  ],
  [
    ["rent reduction", "lower rent"],
    ["Herabsetzung Mietzins", "Mietzins"],
  ],
  [["notice period"], ["Kündigungsfrist"]],
  [["building permit", "planning permission", "construction permit"], ["Baubewilligung"]],
  [
    ["parking permit", "parking card"],
    ["Parkkarte", "Parkbewilligung"],
  ],
  [["residence permit"], ["Aufenthaltsbewilligung"]],
  [["work permit"], ["Arbeitsbewilligung"]],
  [
    ["dog tax", "dog licence", "dog license"],
    ["Hundeabgabe", "Hundesteuer"],
  ],
  [["birth certificate"], ["Geburtsurkunde", "Geburt"]],
  [["marriage certificate"], ["Eheurkunde"]],
  [["death certificate"], ["Todesurkunde"]],
  [["criminal record"], ["Strafregister"]],
  [
    ["driving licence", "driving license", "driver's license", "drivers license"],
    ["Führerausweis", "Strassenverkehrsamt"],
  ],
  [["tax return"], ["Steuererklärung"]],
  [["social assistance", "social welfare", "welfare"], ["Sozialhilfe"]],
  [["health insurance"], ["Krankenversicherung"]],
  [["unemployment"], ["Arbeitslosenversicherung", "Arbeitslosigkeit"]],
  [["debt register", "debt collection", "debt"], ["Betreibung"]],
  [["land register"], ["Grundbuch"]],
  [["commercial register", "company register"], ["Handelsregister"]],
  [["parental leave", "maternity leave"], ["Mutterschaftsurlaub"]],
  [["paternity leave"], ["Vaterschaftsurlaub"]],
  [
    ["day care", "daycare", "childcare", "nursery", "creche"],
    ["Kita", "Kinderbetreuung"],
  ],
  [["conciliation", "conciliation board"], ["Schlichtungsbehörde"]],
  [
    ["demonstration", "protest", "rally"],
    ["Demonstration", "Veranstaltung"],
  ],
  [["street damage", "pothole", "graffiti"], ["Züri wie neu"]],
  [["lost property", "lost and found"], ["Fundbüro"]],
  [["moving", "relocation", "change of address"], ["Umzug"]],
  [["landlord"], ["Vermieter"]],
  [["tenant", "tenants"], ["Mieter"]],
  [["rent"], ["Mietzins", "Miete"]],
  [["lease"], ["Mietvertrag", "Miete"]],
  [["eviction"], ["Ausweisung"]],
  [["dismissal", "fired"], ["Kündigung"]],
  [["employer"], ["Arbeitgeber"]],
  [["employee"], ["Arbeitnehmer"]],
  [["salary", "wage", "wages"], ["Lohn"]],
  [["overtime"], ["Überstundenarbeit", "Überzeit"]],
  [["taxes", "tax"], ["Steuer"]],
  [["school"], ["Schule"]],
  [["kindergarten"], ["Kindergarten"]],
  [
    ["wedding", "marriage", "marry"],
    ["Trauung", "Ehe"],
  ],
  [["divorce"], ["Scheidung"]],
  [["funeral", "burial"], ["Bestattung"]],
  [["inheritance"], ["Erbschaft"]],
  [["passport"], ["Pass"]],
  [
    ["citizenship", "naturalisation", "naturalization"],
    ["Bürgerrecht", "Einbürgerung"],
  ],
  [["noise"], ["Lärm"]],
  [
    ["waste", "garbage", "trash", "rubbish"],
    ["Abfall", "Kehricht"],
  ],
  [["recycling"], ["Recycling", "Entsorgung"]],
  [["electricity"], ["Strom", "Elektrizität"]],
  [["water"], ["Wasser"]],
  [["police"], ["Polizei"]],
  [["court"], ["Gericht"]],
  [["notary"], ["Notariat"]],
  [
    ["scholarship", "grant"],
    ["Stipendium", "Beitrag"],
  ],
  [["event"], ["Veranstaltung"]],
  [
    ["market stall", "stall"],
    ["Markt", "Stand"],
  ],
  [["alcohol"], ["Alkohol", "Patent"]],
  [["restaurant"], ["Gastgewerbe"]],
  [["dog"], ["Hund"]],
  [["birth"], ["Geburt"]],
  [["weapon", "gun", "firearm"], ["Waffe"]],
  [["bicycle", "bike"], ["Velo"]],
  [["parking"], ["Parkieren", "Parkkarte"]],
  [["boat"], ["Schiff"]],
  [["pension"], ["Rente"]],
  [["disability"], ["Invalidität", "Behinderung"]],
  [["data protection", "privacy"], ["Datenschutz"]],
  [
    ["complaint", "ombudsman"],
    ["Beschwerde", "Ombudsstelle"],
  ],
];

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PHRASES = IDEAS.flatMap(([english, german]) =>
  english.map((phrase) => ({
    phrase,
    german,
    find: new RegExp(`(?<![\\p{L}])${escape(phrase)}(?![\\p{L}])`, "iu"),
  })),
).sort((a, b) => b.phrase.length - a.phrase.length);

/** The ideas in what was typed, each with the German words for it; empty when none is known. */
export function germanIdeas(typed: string): string[][] {
  let left = typed.slice(0, 300);
  const out: string[][] = [];
  for (const { find, german } of PHRASES) {
    if (!find.test(left)) continue;
    left = left.replace(find, " ");
    if (!out.some((g) => g[0] === german[0])) out.push([...german]);
    if (out.length === 3) break;
  }
  return out;
}
