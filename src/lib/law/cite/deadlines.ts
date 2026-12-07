/**
 * Curated deadlines: the periods a provision sets, written down by hand so an
 * outside app (Causius) can put them in a matter's calendar. The law's own
 * words stay the authority: every row carries a `quote` that is a literal
 * substring of the German text Solon holds for that provision, and
 * `scripts/verify-cite-deadlines.ts` re-checks each quote against the live API
 * and against the publisher's page. A row whose quote stops matching is a row
 * to review, and the cite says so (`quoteFound: false`).
 *
 * Every row was verified on 2026-12-07 against the held text (Fedlex
 * consolidations of 2026-01-01 for SchKG, 2026-07-01 for ZPO, 2026-10-01 for
 * OR). What could not be verified is listed in docs/design/cite-deadlines.md,
 * not here.
 *
 * Semantics of `computation`:
 *  - `startRule: "day_after"`: the day of the trigger is not counted; the period
 *    runs from the next day (ZPO 142 Abs. 1, OR 77 Abs. 1 Ziff. 1, OR 132 Abs. 1).
 *    For months and years the period ends on the day bearing the trigger's
 *    number (ZPO 142 Abs. 2, OR 77 Abs. 1 Ziff. 3).
 *  - `weekendRule: "next_working_day"`: a last day on a Saturday, Sunday or
 *    recognised public holiday moves to the next working day (ZPO 142 Abs. 3,
 *    OR 78). `"none"`: the end is a fixed date that does not move (the end of a
 *    month a notice of termination runs to).
 *  - `courtHolidays`: whether the court holidays of ZPO 145 Abs. 1 stop the period.
 */

export type DeadlineUnit = "days" | "months" | "years";

export interface DeadlineComputation {
  unit: DeadlineUnit;
  startRule: "day_after" | "same_day";
  weekendRule: "next_working_day" | "none";
  courtHolidays: boolean;
  /** Where the computation rules are: a key of COMPUTATION_RULES. */
  computationRef: string;
}

export interface CuratedDeadline {
  id: string;
  authority: "ch" | "li";
  /** The act's systematic number, as the register stores it. */
  sr: string;
  /** The publisher's anchor of the article. */
  path: string;
  /** The paragraph the period is in ("1", "1bis"); null when the article has none. */
  paragraph: string | null;
  /** ISO 8601 duration: P10D, P30D, P1M, P1Y. */
  period: string;
  /** What starts the period and what must be done within it, in English. */
  trigger: string;
  /** A literal substring of the held German text. */
  quote: string;
  basis: "curated";
  computation: DeadlineComputation;
  /** Exceptions and the rules that change the computation, in English. */
  notes?: string;
}

const ZPO_COURT = {
  weekendRule: "next_working_day",
  startRule: "day_after",
  computationRef: "ZPO 142-145",
} as const;
const SCHKG = {
  unit: "days",
  startRule: "day_after",
  weekendRule: "next_working_day",
  courtHolidays: false,
  computationRef: "SchKG 31, 56",
} as const;
const OR_PERIOD = {
  startRule: "day_after",
  weekendRule: "next_working_day",
  courtHolidays: false,
  computationRef: "OR 77-78",
} as const;
const OR_LIMITATION = { ...OR_PERIOD, computationRef: "OR 77-78, 132" } as const;
const SCHKG_HOLIDAYS =
  "The debt collection holidays (Betreibungsferien, SchKG 56 Ziff. 2) do not stop the period, but a period that would end during them is extended to the third working day after they end (SchKG 63). The court holidays of ZPO 145 do not apply (ZPO 145 Abs. 4).";

export const CURATED_DEADLINES: readonly CuratedDeadline[] = [
  // ── SchKG (SR 281.1) ──
  {
    id: "ch-schkg-74-1-rechtsvorschlag",
    authority: "ch",
    sr: "281.1",
    path: "art_74",
    paragraph: "1",
    period: "P10D",
    trigger:
      "Service of the payment order (Zahlungsbefehl) on the debtor; the objection (Rechtsvorschlag) must be declared to the debt collection office within the period, or at once to the person serving the order.",
    quote:
      "innert zehn Tagen nach der Zustellung dem Betreibungsamt mündlich oder schriftlich zu erklären",
    basis: "curated",
    computation: SCHKG,
    notes: SCHKG_HOLIDAYS,
  },
  {
    id: "ch-schkg-17-2-beschwerde",
    authority: "ch",
    sr: "281.1",
    path: "art_17",
    paragraph: "2",
    period: "P10D",
    trigger:
      "The complainant learns of a ruling (Verfügung) of a debt collection or bankruptcy office; the complaint (Beschwerde) is filed with the supervisory authority.",
    quote:
      "Die Beschwerde muss binnen zehn Tagen seit dem Tage, an welchem der Beschwerdeführer von der Verfügung Kenntnis erhalten hat, angebracht werden.",
    basis: "curated",
    computation: SCHKG,
    notes: `${SCHKG_HOLIDAYS} A complaint for denial or delay of justice has no period (Abs. 3).`,
  },
  // ── ZPO (SR 272) ──
  {
    id: "ch-zpo-311-1-berufung",
    authority: "ch",
    sr: "272",
    path: "art_311",
    paragraph: "1",
    period: "P30D",
    trigger:
      "Service of the reasoned decision, or the later service of its reasons (ZPO 239); the appeal (Berufung) is filed in writing, with reasons, with the appeal court.",
    quote: "innert 30 Tagen seit Zustellung des begründeten Entscheides",
    basis: "curated",
    computation: { unit: "days", ...ZPO_COURT, courtHolidays: true },
    notes:
      "Not in summary proceedings: there the appeal period is ten days (ZPO 314 Abs. 1, its own row) and the court holidays do not apply (ZPO 145 Abs. 2 lit. b).",
  },
  {
    id: "ch-zpo-314-1-berufung-summarisch",
    authority: "ch",
    sr: "272",
    path: "art_314",
    paragraph: "1",
    period: "P10D",
    trigger:
      "Service of a decision given in summary proceedings; the appeal (Berufung) and the answer to it are each due within the period.",
    quote: "beträgt die Frist zur Einreichung der Berufung und zur Berufungsantwort je zehn Tage",
    basis: "curated",
    computation: { unit: "days", ...ZPO_COURT, courtHolidays: false },
    notes:
      "Summary proceedings: the court holidays do not apply (ZPO 145 Abs. 2 lit. b). Family-law disputes under ZPO 271, 276, 302 and 305 have 30 days (Abs. 2).",
  },
  {
    id: "ch-zpo-321-1-beschwerde",
    authority: "ch",
    sr: "272",
    path: "art_321",
    paragraph: "1",
    period: "P30D",
    trigger:
      "Service of the reasoned decision, or the later service of its reasons (ZPO 239); the objection (Beschwerde) is filed in writing, with reasons, with the appeal court.",
    quote: "innert 30 Tagen seit der Zustellung des begründeten Entscheides",
    basis: "curated",
    computation: { unit: "days", ...ZPO_COURT, courtHolidays: true },
    notes:
      "Ten days, not thirty, against a decision in summary proceedings and against other first-instance decisions and procedural rulings (Abs. 2, its own rows).",
  },
  {
    id: "ch-zpo-321-2-beschwerde-summarisch",
    authority: "ch",
    sr: "272",
    path: "art_321",
    paragraph: "2",
    period: "P10D",
    trigger:
      "Service of a decision given in summary proceedings; the objection (Beschwerde) is filed within the period.",
    quote: "so beträgt die Beschwerdefrist zehn Tage",
    basis: "curated",
    computation: { unit: "days", ...ZPO_COURT, courtHolidays: false },
    notes:
      "Summary proceedings: the court holidays do not apply (ZPO 145 Abs. 2 lit. b). The law may provide otherwise (Abs. 2, last words).",
  },
  {
    id: "ch-zpo-321-2-beschwerde-verfuegung",
    authority: "ch",
    sr: "272",
    path: "art_321",
    paragraph: "2",
    period: "P10D",
    trigger:
      "Service of another first-instance decision or a procedural ruling (prozessleitende Verfügung) outside summary proceedings; the objection (Beschwerde) is filed within the period.",
    quote: "so beträgt die Beschwerdefrist zehn Tage",
    basis: "curated",
    computation: { unit: "days", ...ZPO_COURT, courtHolidays: true },
    notes: "The law may provide otherwise (Abs. 2, last words).",
  },
  // ── OR (SR 220): tenancy ──
  {
    id: "ch-or-273-1-anfechtung-kuendigung",
    authority: "ch",
    sr: "220",
    path: "art_273",
    paragraph: "1",
    period: "P30D",
    trigger:
      "Receipt of a notice of termination of a lease; a party challenging it files the request with the conciliation authority.",
    quote: "innert 30 Tagen nach Empfang der Kündigung der Schlichtungsbehörde einreichen",
    basis: "curated",
    computation: { unit: "days", ...OR_PERIOD },
    notes:
      "A forfeiture period of substantive law: the court holidays do not apply (and ZPO 145 Abs. 2 lit. a excludes conciliation proceedings).",
  },
  {
    id: "ch-or-273-2a-erstreckung",
    authority: "ch",
    sr: "220",
    path: "art_273",
    paragraph: "2",
    period: "P30D",
    trigger:
      "Receipt of a notice of termination of a lease of indefinite duration; the tenant requests an extension (Erstreckung) from the conciliation authority.",
    quote: "bei einem unbefristeten Mietverhältnis innert 30 Tagen nach Empfang der Kündigung",
    basis: "curated",
    computation: { unit: "days", ...OR_PERIOD },
    notes:
      "For a fixed-term lease the request is due no later than 60 days before the term ends (Abs. 2 lit. b), a period counted back from the end; not listed as a row.",
  },
  {
    id: "ch-or-271a-1e-sperrfrist",
    authority: "ch",
    sr: "220",
    path: "art_271_a",
    paragraph: "1",
    period: "P3Y",
    trigger:
      "Conclusion of conciliation or court proceedings connected with the lease in which the landlord lost to a substantial extent, withdrew or reduced the claim, waived going to court, or settled; a landlord's notice given within the period is challengeable. A protection period, not a filing deadline.",
    quote:
      "vor Ablauf von drei Jahren nach Abschluss eines mit dem Mietverhältnis zusammenhängenden Schlichtungs- oder Gerichtsverfahrens",
    basis: "curated",
    computation: { unit: "years", ...OR_PERIOD },
    notes:
      "Also after a settlement outside proceedings the tenant can prove in writing (Abs. 2). Does not apply to notice for the landlord's urgent own need, payment arrears and the other cases of Abs. 3.",
  },
  // ── OR: employment ──
  {
    id: "ch-or-336b-2-klage-entschaedigung",
    authority: "ch",
    sr: "220",
    path: "art_336_b",
    paragraph: "2",
    period: "P180D",
    trigger:
      "End of the employment relationship, after a valid written objection (Einsprache) to an abusive dismissal; the action for compensation must be pending within the period or the claim is forfeited.",
    quote:
      "Wird nicht innert 180 Tagen nach Beendigung des Arbeitsverhältnisses eine Klage anhängig gemacht, ist der Anspruch verwirkt.",
    basis: "curated",
    computation: { unit: "days", ...OR_PERIOD },
    notes:
      "The objection itself (Abs. 1) must reach the dismissing party in writing by the end of the notice period: no fixed length, so not a row.",
  },
  {
    id: "ch-or-335c-1-kuendigungsfrist-1",
    authority: "ch",
    sr: "220",
    path: "art_335_c",
    paragraph: "1",
    period: "P1M",
    trigger:
      "Notice of termination of an employment relationship in the first year of service; the relationship ends at the end of a month, one month after the notice.",
    quote: "im ersten Dienstjahr mit einer Kündigungsfrist von einem Monat",
    basis: "curated",
    computation: { unit: "months", ...OR_PERIOD, weekendRule: "none" },
    notes:
      "Counted back from the end of a month: the notice must be received before the period starts. The end of a notice period does not move to a working day. May be changed in writing, by a standard or a collective employment contract (Abs. 2); extended by untaken parental leave (Abs. 3).",
  },
  {
    id: "ch-or-335c-1-kuendigungsfrist-2",
    authority: "ch",
    sr: "220",
    path: "art_335_c",
    paragraph: "1",
    period: "P2M",
    trigger:
      "Notice of termination of an employment relationship in the second to ninth year of service; the relationship ends at the end of a month.",
    quote: "im zweiten bis und mit dem neunten Dienstjahr mit einer Frist von zwei Monaten",
    basis: "curated",
    computation: { unit: "months", ...OR_PERIOD, weekendRule: "none" },
    notes:
      "Counted back from the end of a month: the notice must be received before the period starts. May be changed in writing (Abs. 2); extended by untaken parental leave (Abs. 3).",
  },
  {
    id: "ch-or-335c-1-kuendigungsfrist-3",
    authority: "ch",
    sr: "220",
    path: "art_335_c",
    paragraph: "1",
    period: "P3M",
    trigger:
      "Notice of termination of an employment relationship from the tenth year of service; the relationship ends at the end of a month.",
    quote: "nachher mit einer Frist von drei Monaten je auf das Ende eines Monats gekündigt werden",
    basis: "curated",
    computation: { unit: "months", ...OR_PERIOD, weekendRule: "none" },
    notes:
      "Counted back from the end of a month: the notice must be received before the period starts. May be changed in writing (Abs. 2); extended by untaken parental leave (Abs. 3).",
  },
  // ── OR: sale ──
  {
    id: "ch-or-210-1-gewaehrleistung",
    authority: "ch",
    sr: "220",
    path: "art_210",
    paragraph: "1",
    period: "P2Y",
    trigger:
      "Delivery of the goods to the buyer; warranty claims for defects become time-barred, even for defects found later, unless the seller accepted longer liability.",
    quote: "verjähren mit Ablauf von zwei Jahren nach deren Ablieferung an den Käufer",
    basis: "curated",
    computation: { unit: "years", ...OR_LIMITATION },
    notes:
      "May not be shortened below two years (one for used goods) for consumer sales (Abs. 4). Not available to a seller who deceived the buyer (Abs. 6).",
  },
  {
    id: "ch-or-210-2-gewaehrleistung-werk",
    authority: "ch",
    sr: "220",
    path: "art_210",
    paragraph: "2",
    period: "P5Y",
    trigger:
      "Delivery of goods that, as intended, were built into an immovable work and caused its defect; warranty claims become time-barred.",
    quote: "Die Frist beträgt fünf Jahre",
    basis: "curated",
    computation: { unit: "years", ...OR_LIMITATION },
  },
  {
    id: "ch-or-210-3-kulturgueter-entdeckung",
    authority: "ch",
    sr: "220",
    path: "art_210",
    paragraph: "3",
    period: "P1Y",
    trigger:
      "Discovery of a defect in cultural property (KGTG Art. 2 Abs. 1) by the buyer; the warranty claim becomes time-barred.",
    quote: "verjährt die Klage ein Jahr, nachdem der Käufer den Mangel entdeckt hat",
    basis: "curated",
    computation: { unit: "years", ...OR_LIMITATION },
    notes: "In any case 30 years after the contract was made (its own row).",
  },
  {
    id: "ch-or-210-3-kulturgueter-absolut",
    authority: "ch",
    sr: "220",
    path: "art_210",
    paragraph: "3",
    period: "P30Y",
    trigger:
      "Conclusion of a contract for the sale of cultural property; the warranty claim is time-barred at the latest after the period.",
    quote: "in jedem Fall jedoch 30 Jahre nach dem Vertragsabschluss",
    basis: "curated",
    computation: { unit: "years", ...OR_LIMITATION },
  },
  {
    id: "ch-or-201-4-maengelruege-werk",
    authority: "ch",
    sr: "220",
    path: "art_201",
    paragraph: "4",
    period: "P60D",
    trigger:
      "Receipt of goods that, as intended, were built into an immovable work and caused its defect; the buyer gives notice of the defects.",
    quote: "innert 60 Tagen anzuzeigen",
    basis: "curated",
    computation: { unit: "days", ...OR_PERIOD },
    notes:
      "In force since 2026-01-01. Shorter agreed periods are void. For all other goods the notice is due 'sofort' (Abs. 1, 3): no fixed length, so not a row.",
  },
  {
    id: "ch-or-201-4-maengelruege-werk-verdeckt",
    authority: "ch",
    sr: "220",
    path: "art_201",
    paragraph: "4",
    period: "P60D",
    trigger:
      "Discovery of a defect not recognisable in the usual inspection, in goods built into an immovable work; the buyer gives notice of it.",
    quote: "innert 60 Tagen nach ihrer Entdeckung anzuzeigen",
    basis: "curated",
    computation: { unit: "days", ...OR_PERIOD },
    notes: "In force since 2026-01-01. Shorter agreed periods are void.",
  },
  // ── OR: general part ──
  {
    id: "ch-or-31-1-anfechtung-willensmangel",
    authority: "ch",
    sr: "220",
    path: "art_31",
    paragraph: "1",
    period: "P1Y",
    trigger:
      "Discovery of the error or the deceit, or the end of the fear (Abs. 2); the party declares to the other that it will not keep the contract, or reclaims what it performed, or the contract counts as ratified.",
    quote: "binnen Jahresfrist",
    basis: "curated",
    computation: { unit: "years", ...OR_PERIOD },
  },
  {
    id: "ch-or-60-1-relativ",
    authority: "ch",
    sr: "220",
    path: "art_60",
    paragraph: "1",
    period: "P3Y",
    trigger:
      "The injured party learns of the damage and of the person liable; a claim in tort for damages or satisfaction becomes time-barred.",
    quote:
      "verjährt mit Ablauf von drei Jahren von dem Tage an gerechnet, an welchem der Geschädigte Kenntnis vom Schaden und von der Person des Ersatzpflichtigen erlangt hat",
    basis: "curated",
    computation: { unit: "years", ...OR_LIMITATION },
    notes:
      "Not earlier than the limitation of criminal prosecution where the liable person committed an offence (Abs. 2).",
  },
  {
    id: "ch-or-60-1-absolut",
    authority: "ch",
    sr: "220",
    path: "art_60",
    paragraph: "1",
    period: "P10Y",
    trigger:
      "The harmful conduct took place or ended; a claim in tort is time-barred at the latest after the period.",
    quote: "jedenfalls aber mit Ablauf von zehn Jahren",
    basis: "curated",
    computation: { unit: "years", ...OR_LIMITATION },
    notes: "Twenty years for death or bodily injury (Abs. 1bis, its own row).",
  },
  {
    id: "ch-or-60-1bis-absolut-koerperverletzung",
    authority: "ch",
    sr: "220",
    path: "art_60",
    paragraph: "1bis",
    period: "P20Y",
    trigger:
      "The harmful conduct that killed or injured a person took place or ended; the claim is time-barred at the latest after the period.",
    quote: "jedenfalls aber mit Ablauf von zwanzig Jahren",
    basis: "curated",
    computation: { unit: "years", ...OR_LIMITATION },
    notes: "The relative period is three years from knowledge, as in Abs. 1.",
  },
  {
    id: "ch-or-67-1-relativ",
    authority: "ch",
    sr: "220",
    path: "art_67",
    paragraph: "1",
    period: "P3Y",
    trigger:
      "The person who suffered the loss learns of the claim; a claim for unjust enrichment becomes time-barred.",
    quote:
      "verjährt mit Ablauf von drei Jahren, nachdem der Verletzte von seinem Anspruch Kenntnis erhalten hat",
    basis: "curated",
    computation: { unit: "years", ...OR_LIMITATION },
  },
  {
    id: "ch-or-67-1-absolut",
    authority: "ch",
    sr: "220",
    path: "art_67",
    paragraph: "1",
    period: "P10Y",
    trigger:
      "The claim for unjust enrichment arises; it is time-barred at the latest after the period.",
    quote: "in jedem Fall aber mit Ablauf von zehn Jahren seit der Entstehung des Anspruchs",
    basis: "curated",
    computation: { unit: "years", ...OR_LIMITATION },
  },
  {
    id: "ch-or-127-verjaehrung",
    authority: "ch",
    sr: "220",
    path: "art_127",
    paragraph: null,
    period: "P10Y",
    trigger:
      "The claim falls due (OR 130 Abs. 1); every claim not given another period by federal civil law becomes time-barred.",
    quote: "Mit Ablauf von zehn Jahren verjähren alle Forderungen",
    basis: "curated",
    computation: { unit: "years", ...OR_LIMITATION },
    notes: "Interrupted and restarted by the acts in OR 135 and 137.",
  },
  {
    id: "ch-or-128-verjaehrung",
    authority: "ch",
    sr: "220",
    path: "art_128",
    paragraph: null,
    period: "P5Y",
    trigger:
      "The claim falls due (OR 130 Abs. 1); claims for rent, interest and other periodic payments, food and lodging, craftwork, retail sales, medical care, the professional work of lawyers and notaries, and employees' claims become time-barred.",
    quote: "Mit Ablauf von fünf Jahren verjähren die Forderungen",
    basis: "curated",
    computation: { unit: "years", ...OR_LIMITATION },
    notes: "Interrupted and restarted by the acts in OR 135 and 137.",
  },
  {
    id: "ch-or-128a-relativ",
    authority: "ch",
    sr: "220",
    path: "art_128_a",
    paragraph: null,
    period: "P3Y",
    trigger:
      "The injured party learns of the damage; a contractual claim for death or bodily injury becomes time-barred.",
    quote:
      "verjähren mit Ablauf von drei Jahren vom Tage an gerechnet, an welchem der Geschädigte Kenntnis vom Schaden erlangt hat",
    basis: "curated",
    computation: { unit: "years", ...OR_LIMITATION },
  },
  {
    id: "ch-or-128a-absolut",
    authority: "ch",
    sr: "220",
    path: "art_128_a",
    paragraph: null,
    period: "P20Y",
    trigger:
      "The harmful conduct took place or ended; a contractual claim for death or bodily injury is time-barred at the latest after the period.",
    quote: "jedenfalls aber mit Ablauf von zwanzig Jahren",
    basis: "curated",
    computation: { unit: "years", ...OR_LIMITATION },
  },
];

/**
 * The rules each `computationRef` stands for, each with the words of the law
 * that state it (literal substrings of the held German text, verified like the
 * deadlines).
 */
export interface ComputationRule {
  ref: string;
  summary: string;
  sources: readonly { authority: "ch"; sr: string; path: string; quote: string }[];
}

const ZPO_142_145 = [
  {
    authority: "ch",
    sr: "272",
    path: "art_142",
    quote: "beginnen am folgenden Tag zu laufen",
  },
  {
    authority: "ch",
    sr: "272",
    path: "art_142",
    quote: "so endet sie am nächsten Werktag",
  },
  {
    authority: "ch",
    sr: "272",
    path: "art_144",
    quote: "Gesetzliche Fristen können nicht erstreckt werden.",
  },
  {
    authority: "ch",
    sr: "272",
    path: "art_145",
    quote: "vom 18. Dezember bis und mit dem 2. Januar",
  },
  { authority: "ch", sr: "272", path: "art_145", quote: "b. das summarische Verfahren." },
] as const;
const OR_77_78 = [
  {
    authority: "ch",
    sr: "220",
    path: "art_77",
    quote: "wobei der Tag, an dem der Vertrag geschlossen wurde, nicht mitgerechnet",
  },
  {
    authority: "ch",
    sr: "220",
    path: "art_78",
    quote: "so gilt als Erfüllungstag oder als letzter Tag der Frist der nächstfolgende Werktag",
  },
] as const;

export const COMPUTATION_RULES: readonly ComputationRule[] = [
  {
    ref: "ZPO 142-145",
    summary:
      "Starts the day after the trigger; months end on the same-numbered day; a last day on a Saturday, Sunday or public holiday at the court's seat moves to the next working day; statutory periods cannot be extended; periods stand still from 7 days before to 7 days after Easter, 15 July to 15 August and 18 December to 2 January, except in conciliation and summary proceedings.",
    sources: ZPO_142_145,
  },
  {
    ref: "SchKG 31, 56",
    summary:
      "SchKG periods are computed under the ZPO (SchKG 31); debt collection holidays (7 days before and after Easter and Christmas, 15 to 31 July) do not stop a period but extend one ending in them to the third working day after (SchKG 56, 63); ZPO court holidays apply only to actions before a court (SchKG 56 Abs. 2).",
    sources: [
      {
        authority: "ch",
        sr: "281.1",
        path: "art_31",
        quote: "gelten die Bestimmungen der Zivilprozessordnung",
      },
      {
        authority: "ch",
        sr: "281.1",
        path: "art_56",
        quote:
          "sieben Tage vor und sieben Tage nach Ostern und Weihnachten sowie vom 15. Juli bis zum 31. Juli",
      },
      {
        authority: "ch",
        sr: "281.1",
        path: "art_63",
        quote: "so wird die Frist bis zum dritten Tag nach deren Ende verlängert",
      },
      ...ZPO_142_145.slice(0, 2),
    ],
  },
  {
    ref: "OR 77-78",
    summary:
      "The trigger day is not counted; months and years end on the same-numbered day (the month's last day when it has none); a last day on a Sunday or public holiday at the place of performance moves to the next working day, and federal law treats Saturday as a holiday (SR 173.110.3). No court holidays.",
    sources: OR_77_78,
  },
  {
    ref: "OR 77-78, 132",
    summary:
      "Limitation periods: the day the period starts from is not counted and the period ends when the last day has passed unused (OR 132 Abs. 1); otherwise computed as OR 77-78 (OR 132 Abs. 2). No court holidays.",
    sources: [
      ...OR_77_78,
      {
        authority: "ch",
        sr: "220",
        path: "art_132",
        quote:
          "Bei der Berechnung der Frist ist der Tag, von dem an die Verjährung läuft, nicht mitzurechnen",
      },
    ],
  },
];

const PERIOD = /^P(\d+)([DMY])$/;
const UNIT_OF: Record<string, DeadlineUnit> = { D: "days", M: "months", Y: "years" };

/** Problems with the table, empty when it is sound. Pure; the unit test runs it. */
export function deadlineTableProblems(
  rows: readonly CuratedDeadline[] = CURATED_DEADLINES,
  rules: readonly ComputationRule[] = COMPUTATION_RULES,
): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    if (seen.has(row.id)) problems.push(`${row.id}: duplicate id`);
    seen.add(row.id);
    const m = row.period.match(PERIOD);
    if (!m) problems.push(`${row.id}: period ${row.period} is not P<n>D, P<n>M or P<n>Y`);
    else if (UNIT_OF[m[2]!] !== row.computation.unit)
      problems.push(`${row.id}: period ${row.period} but unit ${row.computation.unit}`);
    if (!/^art_\d+(_[a-z]+)?$|^par_\d+(_[a-z]+)?$/.test(row.path))
      problems.push(`${row.id}: path ${row.path} is not an anchor`);
    if (row.quote.trim() !== row.quote || row.quote.length < 8)
      problems.push(`${row.id}: quote is too short or padded`);
    if (!row.trigger.trim()) problems.push(`${row.id}: no trigger`);
    if (!rules.some((r) => r.ref === row.computation.computationRef))
      problems.push(`${row.id}: unknown computationRef ${row.computation.computationRef}`);
  }
  return problems;
}

/** The curated deadlines of one article; with a paragraph, those of that paragraph or of the whole article. Pure. */
export function deadlinesFor(
  authority: string,
  sr: string | null,
  path: string,
  paragraph: string | null = null,
): CuratedDeadline[] {
  if (!sr) return [];
  return CURATED_DEADLINES.filter(
    (d) =>
      d.authority === authority &&
      d.sr === sr &&
      d.path === path &&
      (!paragraph || !d.paragraph || d.paragraph === paragraph),
  );
}
