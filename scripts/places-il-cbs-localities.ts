/**
 * Israel's localities, as its Central Bureau of Statistics lists them in its locality file
 * ("קובץ היישובים 2023", published on data.gov.il), for the `il-cbs-localities` source.
 *
 *   pnpm run places:il-cbs-localities            write data/places/israel/localities.json
 *   pnpm run places:il-cbs-localities --check    exit 1 when the file differs from the source
 *
 * What it writes: the nation; the file's districts (מחוז), each by its code and, where Wikidata
 * gives the district's item an ISO 3166-2 code (P300), that code too, so the district the world
 * pack held moves here with its id; and every locality the file gives an English name ("שם יישוב
 * באנגלית"), under its district. The rows without one are the file's industrial zones and its
 * "rest of subdistrict" entries, which are not localities people live in. A district's item is
 * found by its name: the file's Hebrew name is its Wikidata label without the word for district
 * or area (מחוז, אזור) in front; the script stops if one is missing or ambiguous.
 *
 * Read through the portal's datastore API (CKAN `datastore_search`), the same rows as the xlsx
 * file, as JSON. A new year's file is a new resource: change RESOURCE and its title.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { itemOf, sparql } from "@/lib/wikidata/query";

const RESOURCE = "d47a54ff-87f0-44b3-b33a-f284c0c38e5a";
const FILE = join(process.cwd(), "data/places/israel/localities.json");
const LOCALES = ["en", "de", "fr", "it", "ru"] as const;

type Row = Record<string, string | number | null>;
const COL = {
  code: "סמל יישוב",
  name: "שם יישוב",
  english: "שם יישוב באנגלית",
  district: "סמל מחוז",
  districtName: "שם מחוז",
} as const;

async function rows(): Promise<Row[]> {
  const url = `https://data.gov.il/api/3/action/datastore_search?resource_id=${RESOURCE}&limit=5000`;
  const res = await fetch(url, {
    headers: { "user-agent": "Solon places importer (solon.orangecat.ch)" },
  });
  if (!res.ok) throw new Error(`data.gov.il answered ${res.status}`);
  const body = (await res.json()) as {
    success: boolean;
    result: { records: Row[]; total: number };
  };
  if (!body.success || body.result.records.length !== body.result.total) {
    throw new Error(
      `data.gov.il returned ${body.result.records.length} of ${body.result.total} rows`,
    );
  }
  return body.result.records;
}

const clean = (s: unknown) =>
  String(s ?? "")
    .replace(/\s+/g, " ")
    .trim();
const stripUnitWord = (s: string) => s.replace(/^(מחוז|אזור)\s+/, "");

async function main(): Promise<number> {
  const records = await rows();
  const districts = new Map<string, string>();
  for (const r of records) districts.set(clean(r[COL.district]), clean(r[COL.districtName]));

  // Israel's districts on Wikidata (items that are part of Israel and labelled "מחוז …" or
  // "אזור …" in Hebrew), with their ISO 3166-2 code where they have one.
  const items = await sparql(
    `SELECT ?i ?he ?iso WHERE { ?i wdt:P17 wd:Q801 ; rdfs:label ?he . FILTER(LANG(?he) = "he") FILTER(STRSTARTS(?he, "מחוז ") || STRSTARTS(?he, "אזור ")) OPTIONAL { ?i wdt:P300 ?iso } }`,
  );
  const itemOfDistrict = new Map<string, { item: string; iso: string | null; he: string }>();
  for (const [code, name] of districts) {
    const hits = items.filter((i) => stripUnitWord(i.he!) === stripUnitWord(name));
    const distinct = [...new Set(hits.map((h) => itemOf(h.i!)))];
    if (distinct.length !== 1) {
      throw new Error(`district ${code} (${name}): ${distinct.length} Wikidata items match`);
    }
    const hit = hits.find((h) => h.iso) ?? hits[0]!;
    itemOfDistrict.set(code, { item: distinct[0]!, iso: hit.iso ?? null, he: hit.he! });
  }
  const labels = await sparql(
    `SELECT ?i ?l (LANG(?l) AS ?lang) WHERE { VALUES ?i { ${[...itemOfDistrict.values()]
      .map((d) => `wd:${d.item}`)
      .join(
        " ",
      )} } ?i rdfs:label ?l . FILTER(LANG(?l) IN (${LOCALES.map((l) => `"${l}"`).join(", ")})) }`,
  );

  const districtRef = (code: string) => {
    const d = itemOfDistrict.get(code)!;
    return d.iso
      ? { scheme: "iso_3166_2", value: d.iso }
      : { scheme: "il_cbs_district", value: code };
  };
  const nation = { scheme: "iso_3166_1", value: "IL" };
  const jurisdictions: unknown[] = [
    {
      ref: nation,
      levelKey: "nation",
      names: [
        { locale: "he", name: "ישראל", nameType: "self" },
        { locale: "en", name: "Israel", nameType: "common" },
        { locale: "de", name: "Israel", nameType: "common" },
        { locale: "fr", name: "Israël", nameType: "common" },
        { locale: "it", name: "Israele", nameType: "common" },
        { locale: "ru", name: "Израиль", nameType: "common" },
      ],
    },
  ];
  const relations: unknown[] = [];
  for (const code of [...districts.keys()].sort()) {
    const d = itemOfDistrict.get(code)!;
    const ref = districtRef(code);
    jurisdictions.push({
      ref,
      levelKey: "district",
      names: [
        { locale: "he", name: d.he, nameType: "self" },
        ...LOCALES.flatMap((locale) => {
          const l = labels.find((x) => itemOf(x.i!) === d.item && x.lang === locale);
          return l ? [{ locale, name: l.l!, nameType: "common" }] : [];
        }),
      ],
      identifiers: [
        ...(ref.scheme === "il_cbs_district" ? [] : [{ scheme: "il_cbs_district", value: code }]),
        { scheme: "wikidata", value: d.item },
      ],
    });
    relations.push({ from: ref, to: nation, relation: "part_of" });
  }
  const localities = records
    .filter((r) => clean(r[COL.english]))
    .sort((a, b) => Number(a[COL.code]) - Number(b[COL.code]));
  for (const r of localities) {
    const ref = { scheme: "il_cbs_locality", value: String(Number(r[COL.code])) };
    jurisdictions.push({
      ref,
      levelKey: "locality",
      names: [
        { locale: "he", name: clean(r[COL.name]), nameType: "self" },
        { locale: "en", name: clean(r[COL.english]), nameType: "self" },
      ],
    });
    relations.push({ from: ref, to: districtRef(clean(r[COL.district])), relation: "part_of" });
  }

  const json = `${JSON.stringify({ pack: "israel", jurisdictions, relations }, null, 2)}\n`;
  if (process.argv.includes("--check")) {
    let have = "";
    try {
      have = readFileSync(FILE, "utf8");
    } catch {
      // no file yet
    }
    if (have !== json) {
      console.error(`${FILE} differs from the Central Bureau of Statistics' file`);
      return 1;
    }
    console.log("data/places/israel/localities.json matches its source");
    return 0;
  }
  mkdirSync(dirname(FILE), { recursive: true });
  writeFileSync(FILE, json);
  console.log(
    `${districts.size} districts and ${localities.length} localities written (${records.length - localities.length} rows without an English name left out)`,
  );
  return 0;
}

main()
  .then((code) => process.exit(code))
  .catch((error: unknown) => {
    console.error(error);
    process.exit(2);
  });
