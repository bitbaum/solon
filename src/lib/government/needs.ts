/**
 * Which office an everyday need belongs to, where the office's own name does
 * not say so: nobody who lost their job searches for "Amt für Arbeit". Slugs
 * of the directory (zurich.ts); a test holds that each one exists.
 */
const NEEDS: readonly [need: RegExp, offices: readonly string[]][] = [
  [/unemploy|lost my job|jobless|arbeitslos|\brav\b|chômage|disoccupa/iu, ["amt-fuer-arbeit"]],
  [
    /work permit|\b[nfs][- ](permit|status)|(permit|status|ausweis) [nfs]\b|asyl(um|such)|arbeitsbewilligung|permis de travail/iu,
    ["arbeitsbewilligungen", "migrationsamt"],
  ],
  [
    /residence permit|\b[bcl][- ](permit|bewilligung)|aufenthalt|niederlassung|visa|visum|immigra|ausländer|permis de séjour|permesso/iu,
    ["migrationsamt", "bevoelkerungsamt"],
  ],
  [
    /passport|identity card|\bid card|(^|[^\p{L}])pass([^\p{L}]|$)|identitätskarte|passeport/iu,
    ["passbuero"],
  ],
  [
    /driv(ing|er'?s?) li[cs]en[cs]e|führerausweis|fahrausweis|number plate|register (a|my) car|autonummer|kontrollschild|permis de conduire/iu,
    ["strassenverkehrsamt"],
  ],
  [
    /\btax(es)?\b|steuer(n|erklärung|rechnung|amt)?(?!\p{L})|impôt|tasse|imposte/iu,
    ["steueramt-finanzdepartement", "steueramt-finanzdirektion"],
  ],
  [
    /\bmov(e|ing)\b|relocat|umzug|umzieh|anmeldung|abmeld|zuzug|wegzug|déménag|trasloc|birth|geburt|death|tod(es)?|marri|marry|wedding|heirat|trauung|citizen|naturali[sz]|einbürger/iu,
    ["bevoelkerungsamt"],
  ],
  [/social (assistance|welfare)|welfare|sozialhilfe|aide sociale/iu, ["soziale-dienste"]],
  [
    /supplementary benefit|zusatzleistung|ergänzungsleistung/iu,
    ["amt-fuer-zusatzleistungen-zur-ahv-iv"],
  ],
  [
    /pension|\bahv\b|\biv\b|disability|invalid|prämienverbilligung|premium reduction/iu,
    ["sozialversicherungsanstalt-des-kantons-zuerich-sva-zuerich"],
  ],
  [/building permit|baubewilligung|baugesuch|planning permission/iu, ["amt-fuer-baubewilligungen"]],
  [
    /police|polizei|stolen|theft|diebstahl|gestohlen|\bdogs?\b|\bhunde?|weapon|waffe/iu,
    ["stadtpolizei", "kantonspolizei-zuerich"],
  ],
  [/\bfire\b|ambulance|feuerwehr|sanität/iu, ["schutz-rettung"]],
  [
    /(start|found|register|open)\p{L}* (an? |my )?(company|business|firm|association|verein)|\bverein|firma|gründ|handelsregister|commercial register/iu,
    ["handelsregisteramt-kanton-zuerich"],
  ],
  [/school|schule|kindergarten|école|scuola/iu, ["schulamt"]],
  [/scholarship|stipend/iu, ["amt-fuer-jugend-und-berufsberatung", "laufbahnzentrum"]],
  [
    /waste|garbage|rubbish|trash|recycl|abfall|kehricht|entsorg|züri-?sack/iu,
    ["entsorgung-recycling-zuerich"],
  ],
  [/electric|strom(?!\p{L})|stromrechnung/iu, ["elektrizitaetswerk-der-stadt-zuerich"]],
  [/\bwater\b|wasser/iu, ["wasserversorgung"]],
  [/\btram\b|\bbus\b|public transport|öffentlicher verkehr/iu, ["verkehrsbetriebe-zuerich"]],
  [/victim|violence|opfer|gewalt/iu, ["kantonale-opferhilfestelle"]],
  [/noise|lärm|mou?ld|schimmel|pollution/iu, ["umwelt-und-gesundheitsschutz"]],
  [/data protection|privacy|datenschutz/iu, ["datenschutzbeauftragte"]],
  [/complain|ombud|treated unfairly|beschwer|unfair/iu, ["ombudsstelle"]],
  [/objection|einsprache|rekurs|appeal/iu, ["bezirksrat-zuerich"]],
];

/** The offices for what a person typed, the likeliest first; empty when the words say nothing known. */
export const officesForNeed = (typed: string): string[] => [
  ...new Set(NEEDS.filter(([need]) => need.test(typed)).flatMap(([, offices]) => offices)),
];
export const NEEDED_OFFICES = [...new Set(NEEDS.flatMap(([, offices]) => offices))];
