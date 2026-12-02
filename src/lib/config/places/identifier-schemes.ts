import type { IdentifierSchemeInput } from "./schema";

/**
 * Identifier schemes: the external codes a place can carry, many per place
 * (§4.3). `reserved` schemes can only be carried by a state authority; the
 * database refuses them on a founded or proposed place.
 */
/** The scheme a country is known by: what national statistics name their countries with. */
export const COUNTRY_SCHEME = "iso_3166_1";
/** The scheme a country's first-level subdivision is known by: what the world's outlines name theirs with. */
export const SUBDIVISION_SCHEME = "iso_3166_2";

export const IDENTIFIER_SCHEMES: readonly IdentifierSchemeInput[] = [
  {
    key: COUNTRY_SCHEME,
    label: { en: "ISO 3166-1 country code", de: "Ländercode ISO 3166-1" },
    pattern: "[A-Z]{2}",
    wikidataProperty: "P297",
    reserved: true,
  },
  {
    // Wikidata's item number: the one scheme expected of every state authority, including
    // those no ISO or national code covers (design §4.3). CC0.
    key: "wikidata",
    label: { en: "Wikidata item", de: "Wikidata-Eintrag" },
    pattern: "Q[1-9][0-9]*",
    urlTemplate: "https://www.wikidata.org/wiki/{value}",
    reserved: true,
  },
  {
    key: "bfs_canton",
    label: { en: "FSO canton number", de: "BFS-Kantonsnummer", fr: "numéro OFS du canton" },
    pattern: "[1-9]|1[0-9]|2[0-6]",
    reserved: true,
  },
  {
    key: "bfs_district",
    label: { en: "FSO district number", de: "BFS-Bezirksnummer", fr: "numéro OFS du district" },
    pattern: "[1-9][0-9]{2,3}",
    reserved: true,
  },
  {
    key: "bfs_municipality",
    label: {
      en: "FSO municipality number",
      de: "BFS-Gemeindenummer",
      fr: "numéro OFS de la commune",
      it: "numero UST del comune",
    },
    pattern: "[1-9][0-9]{0,3}",
    wikidataProperty: "P771",
    reserved: true,
  },
  {
    // The register's code for one territorial version of a commune; a new one
    // with every merger, territory exchange or change of district.
    key: "bfs_municipality_version",
    label: {
      en: "FSO historical municipality code",
      de: "BFS-Historisierungsnummer der Gemeinde",
    },
    pattern: "[1-9][0-9]{0,5}",
    reserved: true,
  },
  {
    key: "zurich_city_district",
    label: { en: "City of Zürich district (Kreis)", de: "Stadtkreis Zürich" },
    pattern: "[1-9]|1[0-2]",
    reserved: true,
  },
  {
    // The federal tax calculator's number for a locality (a postcode and place
    // within a commune), where the rates it applies depend on the locality.
    key: "estv_tax_location",
    label: {
      en: "Federal tax calculator locality",
      de: "Ortschaft im Steuerrechner der ESTV",
      fr: "localité du calculateur fiscal de l'AFC",
      it: "località del calcolatore fiscale dell'AFC",
    },
    pattern: "[1-9][0-9]{8}",
    reserved: true,
  },
  {
    key: "zurich_statistical_quarter",
    label: {
      en: "City of Zürich statistical quarter",
      de: "Statistisches Quartier Stadt Zürich",
    },
    pattern: "[1-9][0-9]{1,2}",
    reserved: true,
  },
  {
    // The two Landschaften the Constitution divides the country into (LR 101,
    // Art. 1), by the names it gives them in brackets and uses for the two
    // electoral districts (Art. 46). There is no numbered code for them.
    key: "li_landschaft",
    label: { en: "Liechtenstein region (Landschaft)", de: "Landschaft Liechtenstein" },
    pattern: "Oberland|Unterland",
    reserved: true,
  },
  {
    // The number swisstopo's official directory of localities gives each of
    // Liechtenstein's communes in its BFS-Nr column: 7001 Vaduz … 7011 Schellenberg.
    key: "li_municipality",
    label: {
      en: "Liechtenstein municipality number",
      de: "Gemeindenummer Liechtenstein",
    },
    pattern: "70(0[1-9]|1[01])",
    reserved: true,
  },
  {
    // Estonia's counties by their code in EHAK, the classification of Estonian
    // administrative units and settlements: 0037 Harju … 0087 Võru.
    key: "ee_county",
    label: { en: "Estonian county code (EHAK)", et: "Maakonna kood (EHAK)" },
    pattern: "00[0-9]{2}",
    reserved: true,
  },
  {
    // Estonia's municipalities (rural municipalities and cities) by their EHAK
    // code: 0784 Tallinn, 0793 Tartu linn.
    key: "ee_municipality",
    label: { en: "Estonian municipality code (EHAK)", et: "Omavalitsuse kood (EHAK)" },
    pattern: "0[1-9][0-9]{2}",
    reserved: true,
  },
  {
    // A district (מחוז) in the locality file of Israel's Central Bureau of Statistics, by its
    // one-digit code there (1 Jerusalem … 6 Southern, 7 Judea and Samaria Area).
    key: "il_cbs_district",
    label: { en: "District code (Israel CBS)", de: "Bezirkscode (Israel, CBS)" },
    pattern: "[1-9]",
    reserved: true,
  },
  {
    // A locality (יישוב) by its code in the Central Bureau of Statistics' locality file
    // ("סמל יישוב"), the code its statistics and the population registry use.
    key: "il_cbs_locality",
    label: { en: "Locality code (Israel CBS)", de: "Ortschaftscode (Israel, CBS)" },
    pattern: "[1-9][0-9]{0,3}",
    reserved: true,
  },
  {
    // Ukraine's administrative-territorial units and territorial communities by their code in
    // the KATOTTH codifier: UA, then seventeen digits (the levels' digits and a check part):
    // UA05000000000010236 Vinnytska oblast.
    key: "ua_katotth",
    label: { en: "Ukrainian KATOTTH code", uk: "Код за Кодифікатором (КАТОТТГ)" },
    pattern: "UA[0-9]{17}",
    wikidataProperty: "P9435",
    reserved: true,
  },
  {
    // A subject of the Russian Federation by the two-digit code the Federal Tax Service numbers
    // its regional offices by (01 Republic of Adygea … 95 Kherson oblast), as its site lists them
    // (www.nalog.gov.ru, read 2026-12-01). The Nenets Autonomous Okrug has no office, and no code,
    // of its own there.
    key: "ru_subject_code",
    label: { en: "Russian subject code (Federal Tax Service)", ru: "Код субъекта (ФНС России)" },
    pattern: "[0-9]{2}",
    reserved: true,
  },
  {
    // Latvia's administrative territories and territorial units by their ATVK code, seven digits
    // (0001000 Rīga, 0038001 Madonas novads), as the Central Statistical Bureau's classification gives them.
    key: "lv_atvk",
    label: { en: "Latvian ATVK code", lv: "ATVK kods" },
    pattern: "00[0-9]{5}",
    wikidataProperty: "P1115",
    reserved: true,
  },
  {
    // Lithuania's counties (01 to 10) and municipalities (two digits from 11), by the codes
    // Statistics Lithuania's lists of administrative territories give them: 13 Vilniaus m. sav.
    key: "lt_admin_code",
    label: {
      en: "Lithuanian administrative territory code (Statistics Lithuania)",
      lt: "Administracinės teritorijos kodas",
    },
    pattern: "0[1-9]|10|[1-9][0-9]",
    reserved: true,
  },
  {
    // The Republic of Korea's units by the leading digits of their legal-dong code (법정동코드)
    // in the Ministry of the Interior and Safety's register: two for a province or metropolitan
    // city (11 Seoul), five for a city, county or district within one (41110 Suwon).
    key: "kr_admin_code",
    label: { en: "Korean legal-dong code", ko: "법정동코드" },
    pattern: "[1-9][0-9]([0-9]{3})?",
    reserved: true,
  },
  {
    // The Netherlands' municipalities and provinces by the code Statistics Netherlands (CBS) gives
    // them: GM and four digits for a municipality (GM0363 Amsterdam; GM9001 to GM9003 for the
    // Caribbean public bodies), PV and two for a province (PV27 Noord-Holland). Wikidata's CBS
    // municipality code (P382) holds the four digits without "GM", so no property is named here.
    key: "nl_cbs_code",
    label: { en: "Dutch CBS region code", nl: "CBS-gebiedscode" },
    pattern: "GM[0-9]{4}|PV[0-9]{2}",
    reserved: true,
  },
  {
    // Belgium's regions, provinces, arrondissements and municipalities by their NIS (REFNIS) code,
    // five digits, as Statistics Belgium numbers them: 02000 Flemish Region, 10000 Antwerp
    // province, 11000 arrondissement of Antwerp, 11002 Antwerp.
    key: "be_nis_code",
    label: { en: "Belgian NIS code", nl: "NIS-code", fr: "code INS", de: "NIS-Kode" },
    pattern: "[0-9]{5}",
    wikidataProperty: "P1567",
    reserved: true,
  },
  {
    // Brazil's states and municipalities by IBGE's code: two digits for a federative unit (42
    // Santa Catarina, 53 the Federal District), seven for a municipality, the first two its state's
    // (4205407 Florianópolis), as IBGE's localities API gives them. Wikidata's IBGE municipality
    // code (P1585) holds the seven digits.
    key: "br_ibge_code",
    label: { en: "Brazilian IBGE code", pt: "Código IBGE" },
    pattern: "[1-5][0-9]([0-9]{5})?",
    wikidataProperty: "P1585",
    reserved: true,
  },
  {
    // Argentina's provinces, departments and local governments by the code the Georef API gives
    // them from the Instituto Geográfico Nacional: two digits for a province or the City (50
    // Mendoza, 02 the City), five for a department or comuna (50021 Godoy Cruz), six for a local
    // government (140532 General Baldissera); the first two are the province's.
    key: "ar_georef_code",
    label: {
      en: "Argentine territorial unit code (IGN, Georef)",
      es: "Código de unidad territorial (IGN, Georef)",
    },
    pattern: "[0-9]{2}|[0-9]{5,6}",
    reserved: true,
  },
  {
    // Chile's regions, provinces and communes by their Código Único Territorial: two digits for a
    // region (05 Valparaíso), three for a province (051), five for a commune (05101), each
    // beginning with its parent's.
    key: "cl_cut",
    label: { en: "Chilean CUT code", es: "Código Único Territorial (CUT)" },
    pattern: "[0-9]{2}|[0-9]{3}|[0-9]{5}",
    wikidataProperty: "P6929",
    reserved: true,
  },
  {
    // Italy's regions, supra-municipal units and comuni by ISTAT's statistical code: two digits for
    // a region (07 Liguria), three for a unit (210 the Metropolitan City of Genova, 021 the
    // autonomous province of Bolzano/Bozen), six for a comune, the first three its unit's
    // historical province code (010025 Genova), as ISTAT's SITUAS lists them. Wikidata's ISTAT ID
    // (P635) holds the same codes.
    key: "it_istat_code",
    label: { en: "Italian ISTAT code", it: "Codice ISTAT" },
    pattern: "[0-9]{2}|[0-9]{3}|[0-9]{6}",
    wikidataProperty: "P635",
    reserved: true,
  },
  {
    // An Italian comune's cadastral code (codice catastale, or Belfiore code): a letter and three
    // digits (D969 Genova), as ISTAT's list gives it; the code a tax code names the comune of birth by.
    key: "it_cadastral_code",
    label: { en: "Italian cadastral code", it: "Codice catastale" },
    pattern: "[A-Z][0-9]{3}",
    wikidataProperty: "P806",
    reserved: true,
  },
  {
    // Austria's Gemeinden by Statistik Austria's Gemeindekennziffer: five digits, the first its
    // Land's, the first three its district's (70508 Ebbs, in Kufstein, 705). Vienna is 90001; its
    // 23 districts carry Statistik Austria's Gemeindecodes 90101 to 92301, which Wikidata's Austrian
    // municipality key (P964) holds too.
    key: "at_gkz",
    label: { en: "Austrian municipality code (Gemeindekennziffer)", de: "Gemeindekennziffer" },
    pattern: "[1-9][0-9]{4}",
    wikidataProperty: "P964",
    reserved: true,
  },
  {
    // Austria's political districts by Statistik Austria's code: three digits, the first the
    // Land's (705 Kufstein; 701 Innsbruck, a Statutarstadt; 900 Vienna, 901 to 923 its districts).
    key: "at_district_code",
    label: {
      en: "Austrian political district code",
      de: "Kennziffer des politischen Bezirks",
    },
    pattern: "[1-9][0-9]{2}",
    reserved: true,
  },
  {
    // The root of the world pack: the Earth, the one place every country is part of.
    key: "world_root",
    label: { en: "The Earth", de: "Die Erde" },
    pattern: "earth",
    reserved: true,
  },
  {
    // A country's subdivision by its ISO 3166-2 code: the country's ISO 3166-1
    // code, a hyphen and up to three letters or digits. A US state's is `US-`
    // and its postal code (US-WY), the code the law registry keys a state by.
    key: SUBDIVISION_SCHEME,
    label: { en: "ISO 3166-2 subdivision code", de: "Code der Unterteilung ISO 3166-2" },
    pattern: "[A-Z]{2}-[A-Z0-9]{1,3}",
    wikidataProperty: "P300",
    reserved: true,
  },
  {
    // A US state, or the District of Columbia, by its two-digit FIPS code
    // (ANSI INCITS 38), as the Census Bureau lists it: 01 Alabama … 56 Wyoming.
    // 60 and above are the outlying areas.
    key: "us_state_fips",
    label: { en: "State FIPS code", de: "FIPS-Code des Bundesstaats" },
    pattern: "0[1-9]|[1-4][0-9]|5[0-6]",
    wikidataProperty: "P5087",
    reserved: true,
  },
  {
    // A US county or county equivalent by its five-digit FIPS code (ANSI
    // INCITS 31): the state's two digits, then the county's three, as the
    // Census Bureau lists it: 56021 Laramie County, Wyoming.
    key: "us_county_fips",
    label: { en: "County FIPS code", de: "FIPS-Code des County" },
    pattern: "(0[1-9]|[1-4][0-9]|5[0-6])[0-9]{3}",
    wikidataProperty: "P882",
    reserved: true,
  },
];
