"""
Belgium's places as a Solon fixture: the nation, its three regions, ten
provinces, arrondissements and municipalities as Statistics Belgium (Statbel)
nests them, and the three communities beside that hierarchy. Writes
data/places/belgium/administrative-units.json.

Run by hand when a source changes (stdlib only):

    python3 -I scripts/places/belgium-units.py

Sources:
- Statbel's own hierarchy, from its dissemination platform be.STAT: the views
  "Number of local units per quarter, per municipality" in English, Dutch and
  French (one row per municipality with its region, province and administrative
  arrondissement, in the municipal map of 1 January 2025: 565 municipalities).
  statbel.fgov.be itself answers a reader with a CAPTCHA, so its REFNIS file is
  not read; be.STAT answers.
- The municipalities' REFNIS (NIS) codes, from Eurostat's list of local
  administrative units "EU-27-LAU-2026-NUTS-2024" (sheet BE, delivered by
  Statbel, the national statistical institute), matched by name; its column
  "LAU NAME NATIONAL" is the name in the language of the municipality's
  language area. Eurostat's NUTS 2024 names (GISCO, NUTS_AT_2024.csv) say which
  arrondissement part is the German-speaking Community: NUTS 3 region BE336,
  "Bezirk Verviers — Deutschsprachige Gemeinschaft".
- The communities: Constitution Art. 2 (the three communities), Art. 127 and
  128 (the French and Flemish Communities' decrees have force in the French and
  Dutch language areas, and towards some institutions in bilingual
  Brussels-Capital), Art. 130 (the German-speaking Community's in the German
  language area); vlaanderen.be ("Het Nederlandse taalgebied bestaat uit alle
  gemeenten van het Vlaamse Gewest"); federation-wallonie-bruxelles.be (the
  French language area is the Walloon Region less the German-language part).
  Brussels' 19 municipalities get no community: there the two communities
  reach institutions, not the territory.
- Wikidata (CC0): items by NIS code (property P1567, no end date P576), their
  labels in English, German, Italian and Russian; the codes of the regions,
  provinces and arrondissements by the item whose Dutch label is Statbel's
  name (checked against the leading digits of their municipalities' codes).
"""
import csv
import io
import json
import os
import re
import sys
import unicodedata
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
import zipfile

BESTAT = "https://bestat.statbel.fgov.be/bestat/api/views/{}/result/JSON"
VIEWS = {
    "en": "9da799f6-3315-4ec0-aac5-1300d2d751cd",
    "nl": "0b17c2e0-355e-4ae9-b78c-4179ba6761de",
    "fr": "04f3d23b-9422-4d08-a856-ab547ccf7b38",
}
LAU = "https://ec.europa.eu/eurostat/documents/d/nuts/eu-27-lau-2026-nuts-2024"
NUTS = "https://gisco-services.ec.europa.eu/distribution/v2/nuts/csv/NUTS_AT_2024.csv"
GERMAN_NUTS3 = "BE336"
SPARQL = "https://query.wikidata.org/sparql"
OUT = os.path.join(
    os.path.dirname(__file__), "..", "..", "data", "places", "belgium", "administrative-units.json"
)
AGENT = "solon-places-builder/1.0 (https://github.com/bitbaum/solon)"

# ISO 3166-2 code -> Wikidata item, as data/places/world/subdivisions.json held them
# (the world-subdivisions source) before this pack took them over.
ISO = {
    "BE-VLG": "Q9337",
    "BE-WAL": "Q231",
    "BE-BRU": "Q240",
    "BE-VAN": "Q1116",
    "BE-VBR": "Q1118",
    "BE-VLI": "Q1095",
    "BE-VOV": "Q1114",
    "BE-VWV": "Q1113",
    "BE-WBR": "Q1122",
    "BE-WHT": "Q1129",
    "BE-WLG": "Q1127",
    "BE-WLX": "Q1126",
    "BE-WNA": "Q1125",
}
NATION_ITEM = "Q31"
# Constitution Art. 2, in its Dutch and French texts (dekamer.be, March 2021 editions), and
# Eurostat's German name for NUTS 3 BE336; each community's own name first.
COMMUNITIES = [
    {
        "item": "Q9331",
        "names": [("nl", "Vlaamse Gemeenschap", "self"), ("fr", "Communauté flamande", "official_other")],
    },
    {
        "item": "Q89959",
        "names": [("fr", "Communauté française", "self"), ("nl", "Franse Gemeenschap", "official_other")],
    },
    {
        "item": "Q90027",
        "names": [
            ("de", "Deutschsprachige Gemeinschaft", "self"),
            ("fr", "Communauté germanophone", "official_other"),
            ("nl", "Duitstalige Gemeenschap", "official_other"),
        ],
    },
]
OTHER = ["en", "de", "fr", "it", "ru"]


def fetch(url, accept="application/json"):
    req = urllib.request.Request(url, headers={"Accept": accept, "User-Agent": AGENT})
    with urllib.request.urlopen(req, timeout=600) as r:
        return r.read()


def sparql(query):
    url = SPARQL + "?" + urllib.parse.urlencode({"query": query})
    return list(csv.DictReader(io.StringIO(fetch(url, "text/csv").decode("utf-8"))))


def labels(items, langs):
    out = {}
    items = list(items)
    for i in range(0, len(items), 200):
        values = " ".join(f"wd:{q}" for q in items[i : i + 200])
        for r in sparql(
            "SELECT ?item ?lang ?label WHERE { VALUES ?item { %s } ?item rdfs:label ?label . "
            "BIND(LANG(?label) AS ?lang) FILTER(?lang IN (%s)) }"
            % (values, ",".join(f'"{l}"' for l in langs))
        ):
            out.setdefault(r["item"].rsplit("/", 1)[1], {})[r["lang"]] = r["label"]
    return out


def xlsx_sheet(data, name):
    """The rows of one sheet of an .xlsx file, as lists of strings (stdlib only)."""
    ns = {
        "m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
        "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    }
    z = zipfile.ZipFile(io.BytesIO(data))
    shared = []
    if "xl/sharedStrings.xml" in z.namelist():
        for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", ns):
            shared.append("".join(t.text or "" for t in si.iter(f"{{{ns['m']}}}t")))
    book = ET.fromstring(z.read("xl/workbook.xml"))
    rid = next(
        s.get(f"{{{ns['r']}}}id") for s in book.find("m:sheets", ns) if s.get("name") == name
    )
    rels = ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))
    target = next(r.get("Target") for r in rels if r.get("Id") == rid)
    path = target.lstrip("/") if target.startswith("/") else "xl/" + target
    rows = []
    for row in ET.fromstring(z.read(path)).iter(f"{{{ns['m']}}}row"):
        cells = {}
        for c in row.findall("m:c", ns):
            col = re.match(r"[A-Z]+", c.get("r")).group(0)
            index = 0
            for ch in col:
                index = index * 26 + ord(ch) - 64
            v = c.find("m:v", ns)
            if c.get("t") == "s":
                value = shared[int(v.text)]
            elif c.get("t") == "inlineStr":
                value = "".join(t.text or "" for t in c.iter(f"{{{ns['m']}}}t"))
            else:
                value = v.text if v is not None else None
            cells[index - 1] = value
        width = max(cells) + 1 if cells else 0
        rows.append([cells.get(i) for i in range(width)])
    return rows


def norm(name):
    return re.sub(r"[’']", "'", name or "").strip()


def strip_prefix(name, prefixes):
    for p in prefixes:
        if name.startswith(p):
            return name[len(p) :]
    return name


def main():
    views = {
        lang: json.loads(fetch(BESTAT.format(view)))["facts"] for lang, view in VIEWS.items()
    }
    en, nl, fr = views["en"], views["nl"], views["fr"]
    if not (len(en) == len(nl) == len(fr)):
        sys.exit("be.STAT views differ in length")
    statbel = []
    for e, n, f in zip(en, nl, fr):
        if not e["Municipality"] or e["Municipality"].startswith("Unknown"):
            continue
        if e["Number of local units"] != n["Aantal vestigingseenheden"]:
            sys.exit("be.STAT views are not in the same order")
        statbel.append(
            {
                "region_nl": n["Gewest"],
                "region_fr": f["Région"],
                "province_nl": n["Provincie"],
                "province_fr": f["Province"],
                "arrondissement_nl": n["Arrondissement"],
                "arrondissement_fr": f["Arrondissement"],
                "nl": n["Gemeente"],
                "fr": f["Commune"],
            }
        )

    lau_rows = xlsx_sheet(fetch(LAU, "*/*"), "BE")
    header = lau_rows[0]
    col = {h: i for i, h in enumerate(header) if h}
    lau = [
        {
            "nuts3": r[col["NUTS3"]],
            "code": str(int(float(r[col["LAU CODE"]]))).zfill(5),
            "national": r[col["LAU NAME NATIONAL"]],
            "latin": r[col["LAU NAME LATIN"]],
        }
        for r in lau_rows[1:]
        if len(r) > col["LAU CODE"] and r[col["LAU CODE"]]
    ]
    nuts = {r["NUTS_ID"]: r["NUTS_NAME"] for r in csv.DictReader(io.StringIO(fetch(NUTS, "*/*").decode("utf-8")))}
    if "Deutschsprachige Gemeinschaft" not in nuts.get(GERMAN_NUTS3, ""):
        sys.exit(f"NUTS {GERMAN_NUTS3} is {nuts.get(GERMAN_NUTS3)!r}")

    # Eurostat's list is the list of municipalities (the be.STAT view leaves out Herstappe); each
    # to its be.STAT row by a name in common, ignoring case and accents.
    def key(name):
        return unicodedata.normalize("NFKD", norm(name)).encode("ascii", "ignore").decode().lower()

    by_name = {}
    for m in statbel:
        for name in {key(m["nl"]), key(m["fr"])}:
            by_name.setdefault(name, []).append(m)
    municipalities = []
    taken = set()
    for l in lau:
        # The national name first: "Saint-Nicolas", Sint-Niklaas's French name, is also a municipality.
        hits = {id(m): m for m in by_name.get(key(l["national"]), [])}
        if not hits:
            hits = {id(m): m for m in by_name.get(key(l["latin"]), [])}
        if len(hits) > 1:
            sys.exit(f"{l['code']} {l['national']}: {len(hits)} be.STAT rows")
        m = next(iter(hits.values())) if hits else None
        if m is not None:
            if id(m) in taken:
                sys.exit(f"{l['code']}: be.STAT row taken twice")
            taken.add(id(m))
        municipalities.append({"lau": l, "statbel": m})
    # One Eurostat NUTS 3 region lies in one Statbel arrondissement; a municipality be.STAT does not
    # list takes the arrondissement of the others in its NUTS 3 region.
    by_nuts = {}
    for x in municipalities:
        if x["statbel"]:
            by_nuts.setdefault(x["lau"]["nuts3"], set()).add(
                tuple(x["statbel"][k] for k in ("region_nl", "region_fr", "province_nl", "province_fr", "arrondissement_nl", "arrondissement_fr"))
            )
    for x in municipalities:
        if not x["statbel"]:
            places = by_nuts.get(x["lau"]["nuts3"], set())
            if len(places) != 1:
                sys.exit(f"{x['lau']['code']} {x['lau']['national']}: NUTS {x['lau']['nuts3']} spans {places}")
            keys = ("region_nl", "region_fr", "province_nl", "province_fr", "arrondissement_nl", "arrondissement_fr")
            x["statbel"] = dict(zip(keys, next(iter(places))))
            x["statbel"]["nl"] = x["statbel"]["fr"] = x["lau"]["national"]
            print(f"{x['lau']['code']} {x['lau']['national']}: not in be.STAT, placed by NUTS {x['lau']['nuts3']}", file=sys.stderr)
        x["statbel"]["lau"] = x["lau"]
    statbel = [x["statbel"] for x in municipalities]

    # Wikidata: every item carrying a NIS code, current.
    coded = sparql(
        "SELECT ?item ?code WHERE { ?item wdt:P1567 ?code . FILTER NOT EXISTS { ?item wdt:P576 ?end } }"
    )
    items_by_code = {}
    for r in coded:
        items_by_code.setdefault(r["code"], set()).add(r["item"].rsplit("/", 1)[1])
    upper = {c: q for c, q in items_by_code.items() if c.endswith("000") or c in ("20001", "20002")}
    upper_labels = labels({q for qs in upper.values() for q in qs}, ["nl"])

    def code_for(nl_name, kind):
        hits = sorted(
            (c, q)
            for c, qs in upper.items()
            for q in qs
            if upper_labels.get(q, {}).get("nl", "").lower() == nl_name.lower()
        )
        if kind == "region":
            hits = [h for h in hits if h[0] in ("02000", "03000", "04000")]
        elif kind == "province":
            hits = [h for h in hits if h[0][1:] == "0000" or h[0] in ("20001", "20002")]
        else:
            hits = [h for h in hits if h[0][2:] == "000" and h[0][1] != "0"]
        if len(hits) != 1:
            sys.exit(f"{kind} {nl_name}: {hits}")
        return hits[0]

    regions, provinces, arrondissements = {}, {}, {}
    for m in statbel:
        r = regions.setdefault(m["region_nl"], {"nl": m["region_nl"], "fr": m["region_fr"]})
        m["region"] = r
        if m["province_nl"]:
            p = provinces.setdefault(
                m["province_nl"],
                {
                    "nl": strip_prefix(m["province_nl"], ["Provincie "]),
                    "fr": strip_prefix(m["province_fr"], ["Province de ", "Province du ", "Province d’"]),
                    "region": r,
                },
            )
        else:
            p = None
        m["province"] = p
        a = arrondissements.setdefault(
            m["arrondissement_nl"],
            {"nl": m["arrondissement_nl"], "fr": m["arrondissement_fr"], "province": p, "region": r, "codes": set()},
        )
        a["codes"].add(m["lau"]["code"])
        m["arrondissement"] = a
    for r in regions.values():
        r["code"], r["item"] = code_for(r["nl"], "region")
    for p in provinces.values():
        p["code"], p["item"] = code_for(p["nl"], "province")
    for a in arrondissements.values():
        a["code"], a["item"] = code_for(a["nl"], "arrondissement")
        prefixes = {c[:2] for c in a["codes"]}
        if prefixes != {a["code"][:2]}:
            sys.exit(f"{a['nl']} {a['code']}: its municipalities' codes begin {prefixes}")
    iso_by_item = {q: k for k, q in ISO.items()}
    for unit in list(regions.values()) + list(provinces.values()):
        unit["iso"] = iso_by_item[unit["item"]]

    municipality_item = {}
    for m in statbel:
        qs = items_by_code.get(m["lau"]["code"], set())
        if len(qs) == 1:
            municipality_item[m["lau"]["code"]] = next(iter(qs))
        else:
            print(f"{m['lau']['code']} {m['nl']}: {len(qs)} Wikidata items, none used", file=sys.stderr)
    every = (
        set(municipality_item.values())
        | {u["item"] for u in list(regions.values()) + list(provinces.values()) + list(arrondissements.values())}
        | {c["item"] for c in COMMUNITIES}
        | {NATION_ITEM}
    )
    wd = labels(every, OTHER + ["nl"])

    def names(own, item):
        """own: [(locale, name, type)], then Wikidata's labels for the locales not yet named."""
        out, seen = [], set()
        for locale, name, kind in own:
            if name and (locale, name) not in seen:
                out.append({"locale": locale, "name": name, "nameType": kind})
                seen.add((locale, name))
        named = {n["locale"] for n in out}
        for locale in OTHER:
            label = wd.get(item, {}).get(locale)
            if label and locale not in named:
                out.append({"locale": locale, "name": label, "nameType": "common"})
        return out

    def own_names(region_nl, nl_name, fr_name, german=None):
        """The names a unit has in its own language area's language first."""
        if german:
            return [("de", german, "self"), ("fr", fr_name, "common"), ("nl", nl_name, "common")]
        if region_nl == "Vlaams Gewest":
            return [("nl", nl_name, "self"), ("fr", fr_name, "common")]
        if region_nl == "Waals Gewest":
            return [("fr", fr_name, "self"), ("nl", nl_name, "common")]
        return [("nl", nl_name, "self"), ("fr", fr_name, "self")]

    def ref(unit):
        if unit.get("iso"):
            return {"scheme": "iso_3166_2", "value": unit["iso"]}
        return {"scheme": "be_nis_code", "value": unit["code"]}

    def identifiers(unit):
        ids = []
        if unit.get("iso"):
            ids.append({"scheme": "be_nis_code", "value": unit["code"]})
        ids.append({"scheme": "wikidata", "value": unit["item"]})
        return ids

    jurisdictions = [
        {
            "ref": {"scheme": "iso_3166_1", "value": "BE"},
            "levelKey": "nation",
            "identifiers": [{"scheme": "wikidata", "value": NATION_ITEM}],
            "names": names(
                [(l, wd[NATION_ITEM][l], "self") for l in ("nl", "fr", "de")], NATION_ITEM
            ),
        }
    ]
    relations = []

    def part_of(child, parent):
        relations.append({"from": child, "to": parent, "relation": "part_of"})

    nation = {"scheme": "iso_3166_1", "value": "BE"}
    for r in sorted(regions.values(), key=lambda r: r["code"]):
        jurisdictions.append(
            {
                "ref": ref(r),
                "levelKey": "federated_region",
                "identifiers": identifiers(r),
                "names": names(own_names(r["nl"], r["nl"], r["fr"]), r["item"]),
            }
        )
        part_of(ref(r), nation)
    for p in sorted(provinces.values(), key=lambda p: p["code"]):
        jurisdictions.append(
            {
                "ref": ref(p),
                "levelKey": "province",
                "identifiers": identifiers(p),
                "names": names(own_names(p["region"]["nl"], p["nl"], p["fr"]), p["item"]),
            }
        )
        part_of(ref(p), ref(p["region"]))
    for a in sorted(arrondissements.values(), key=lambda a: a["code"]):
        capital = a["province"] is None
        jurisdictions.append(
            {
                "ref": ref(a),
                "levelKey": "capital_arrondissement" if capital else "arrondissement",
                "identifiers": identifiers(a),
                "names": names(own_names(a["region"]["nl"], a["nl"], a["fr"]), a["item"]),
            }
        )
        part_of(ref(a), ref(a["region"] if capital else a["province"]))

    german, french, flemish = [], [], []
    merged = {}
    for m in sorted(statbel, key=lambda m: m["lau"]["code"]):
        code = m["lau"]["code"]
        is_german = m["lau"]["nuts3"] == GERMAN_NUTS3
        item = municipality_item.get(code)
        place = {
            "ref": {"scheme": "be_nis_code", "value": code},
            "levelKey": "capital_municipality" if m["province"] is None else "municipality",
            "names": names(
                own_names(m["region"]["nl"], m["nl"], m["fr"], m["lau"]["national"] if is_german else None),
                item,
            ),
        }
        if item:
            place["identifiers"] = [{"scheme": "wikidata", "value": item}]
        jurisdictions.append(place)
        part_of(place["ref"], ref(m["arrondissement"]))
        if is_german:
            german.append(code)
        elif m["region"]["nl"] == "Waals Gewest":
            french.append(code)
        elif m["region"]["nl"] == "Vlaams Gewest":
            flemish.append(code)
        merged[code] = m

    for community, members in zip(COMMUNITIES, (flemish, french, german)):
        cref = {"scheme": "wikidata", "value": community["item"]}
        jurisdictions.append(
            {"ref": cref, "levelKey": "community", "names": names(community["names"], community["item"])}
        )
        for code in members:
            relations.append(
                {"from": cref, "to": {"scheme": "be_nis_code", "value": code}, "relation": "overlaps"}
            )

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(
            {"pack": "belgium", "jurisdictions": jurisdictions, "relations": relations},
            f,
            ensure_ascii=False,
            indent=2,
        )
        f.write("\n")
    print(
        f"{len(regions)} regions, {len(provinces)} provinces, {len(arrondissements)} arrondissements, "
        f"{len(statbel)} municipalities ({len(municipality_item)} with a Wikidata item); "
        f"communities: Flemish {len(flemish)}, French {len(french)}, German-speaking {len(german)}"
    )


if __name__ == "__main__":
    main()
