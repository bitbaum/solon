"""
The Netherlands' places as a Solon fixture: the nation, its twelve provinces,
its municipalities (gemeenten) and the three public bodies (openbare lichamen)
of the Caribbean Netherlands. Writes data/places/netherlands/administrative-units.json.

Run by hand when a source changes (stdlib only; CBS publishes the next year's
table in the autumn, so set TABLE to it on 1 January):

    python3 -I scripts/places/netherlands-units.py

Sources:
- Statistics Netherlands (CBS), table "Gebieden in Nederland 2026" (86247NED),
  OData: every municipality of 2026 with its code (GMxxxx) and the province it
  lies in (PVxx). CC BY 4.0.
- CBS, table 83698NED ("Caribisch Nederland; bevolking"), its region list:
  Bonaire (GM9001), Sint Eustatius (GM9002) and Saba (GM9003), each an
  "openbaar lichaam" since 10 October 2010 (Wet openbare lichamen BES).
- Wikidata (CC0): the item of each municipality, matched by its CBS code
  (property P382, four digits without "GM", items with no end date P576), and
  its labels in English, German, French, Italian and Russian; the provinces'
  and public bodies' items and labels by the item their ISO 3166-2 code had in
  Solon's world file (data/places/world/subdivisions.json, ISO below).
"""
import csv
import io
import json
import os
import re
import sys
import urllib.parse
import urllib.request

TABLE = "86247NED"
CBS = "https://opendata.cbs.nl/ODataApi/odata"
CARIBBEAN_TABLE = "83698NED"
SPARQL = "https://query.wikidata.org/sparql"
OUT = os.path.join(
    os.path.dirname(__file__), "..", "..", "data", "places", "netherlands", "administrative-units.json"
)
LOCALES = ["en", "de", "fr", "it", "ru"]

# ISO 3166-2 code -> Wikidata item, as data/places/world/subdivisions.json held them
# (the world-subdivisions source) before this pack took them over.
ISO = {
    "NL-DR": "Q772",
    "NL-FL": "Q707",
    "NL-FR": "Q770",
    "NL-GE": "Q775",
    "NL-GR": "Q752",
    "NL-LI": "Q1093",
    "NL-NB": "Q1101",
    "NL-NH": "Q701",
    "NL-OV": "Q773",
    "NL-UT": "Q776",
    "NL-ZE": "Q705",
    "NL-ZH": "Q694",
    "NL-BQ1": "Q25396",
    "NL-BQ2": "Q25528",
    "NL-BQ3": "Q26180",
}
# The Netherlands (the country in Europe and the Caribbean, ISO NL).
NATION_ITEM = "Q55"
AGENT = "solon-places-builder/1.0 (https://github.com/bitbaum/solon)"


def fetch(url, accept="application/json"):
    req = urllib.request.Request(url, headers={"Accept": accept, "User-Agent": AGENT})
    with urllib.request.urlopen(req, timeout=300) as r:
        return r.read()


def sparql(query):
    url = SPARQL + "?" + urllib.parse.urlencode({"query": query})
    return list(csv.DictReader(io.StringIO(fetch(url, "text/csv").decode("utf-8"))))


def labels(items, langs):
    """{item: {lang: label}} for the given items."""
    values = " ".join(f"wd:{q}" for q in items)
    rows = sparql(
        "SELECT ?item ?lang ?label WHERE { VALUES ?item { %s } ?item rdfs:label ?label . "
        "BIND(LANG(?label) AS ?lang) FILTER(?lang IN (%s)) }"
        % (values, ",".join(f'"{l}"' for l in langs))
    )
    out = {}
    for r in rows:
        out.setdefault(r["item"].rsplit("/", 1)[1], {})[r["lang"]] = r["label"]
    return out


def names(self_locale, self_name, wd):
    result = [{"locale": self_locale, "name": self_name, "nameType": "self"}]
    for locale in LOCALES:
        if wd.get(locale):
            result.append({"locale": locale, "name": wd[locale], "nameType": "common"})
    return result


def dutch_date(text):
    """dd-mm-yyyy -> yyyy-mm-dd."""
    d, m, y = text.split("-")
    return f"{y}-{m}-{d}"


def main():
    rows = json.loads(fetch(f"{CBS}/{TABLE}/TypedDataSet?$format=json"))["value"]
    regions = {
        r["Key"].strip(): r for r in json.loads(fetch(f"{CBS}/{TABLE}/RegioS?$format=json"))["value"]
    }
    caribbean = json.loads(fetch(f"{CBS}/{CARIBBEAN_TABLE}/CaribischNederland?$format=json"))["value"]
    municipalities = [
        {
            "code": r["Code_1"].strip(),
            "name": r["Naam_2"].strip(),
            "province_code": r["Code_28"].strip(),
            "province_name": r["Naam_29"].strip(),
        }
        for r in rows
    ]
    provinces = sorted({(m["province_code"], m["province_name"]) for m in municipalities})
    if len(provinces) != 12:
        sys.exit(f"expected 12 provinces, read {len(provinces)}")

    # Provinces: CBS's name against the item's Dutch or West Frisian label (Fryslân).
    province_items = [ISO[k] for k in ISO if not k.startswith("NL-BQ")]
    province_labels = labels(province_items, ["nl", "fy"])
    iso_by_item = {q: k for k, q in ISO.items()}
    province_iso = {}
    for code, name in provinces:
        hits = [q for q in province_items if name in province_labels.get(q, {}).values()]
        if len(hits) != 1:
            sys.exit(f"province {code} {name}: {len(hits)} Wikidata items")
        province_iso[code] = iso_by_item[hits[0]]

    # Public bodies: CBS's name against the item's Dutch label.
    bodies = [c for c in caribbean if c["Key"].strip().startswith("GM")]
    body_items = [ISO[k] for k in ISO if k.startswith("NL-BQ")]
    body_labels = labels(body_items, ["nl"])
    body_iso = {}
    for b in bodies:
        hits = [q for q in body_items if body_labels.get(q, {}).get("nl") == b["Title"]]
        if len(hits) != 1:
            sys.exit(f"public body {b['Key']}: {len(hits)} Wikidata items")
        body_iso[b["Key"].strip()] = iso_by_item[hits[0]]

    # Municipalities by CBS code (P382), current items only.
    found = sparql(
        "SELECT ?item ?code WHERE { ?item wdt:P382 ?code . FILTER NOT EXISTS { ?item wdt:P576 ?end } }"
    )
    by_code = {}
    for r in found:
        by_code.setdefault("GM" + r["code"], set()).add(r["item"].rsplit("/", 1)[1])
    municipality_item = {}
    for m in municipalities:
        items = by_code.get(m["code"], set())
        if len(items) == 1:
            municipality_item[m["code"]] = next(iter(items))
        else:
            print(f"{m['code']} {m['name']}: {len(items)} Wikidata items, none used", file=sys.stderr)
    all_items = list(municipality_item.values()) + list(ISO.values()) + [NATION_ITEM]
    wd = {}
    for i in range(0, len(all_items), 200):
        wd.update(labels(all_items[i : i + 200], LOCALES + ["nl"]))

    jurisdictions = [
        {
            "ref": {"scheme": "iso_3166_1", "value": "NL"},
            "levelKey": "nation",
            "identifiers": [{"scheme": "wikidata", "value": NATION_ITEM}],
            "names": names("nl", wd[NATION_ITEM]["nl"], wd[NATION_ITEM]),
        }
    ]
    relations = []
    for code, name in provinces:
        iso = province_iso[code]
        jurisdictions.append(
            {
                "ref": {"scheme": "iso_3166_2", "value": iso},
                "levelKey": "province",
                "identifiers": [
                    {"scheme": "nl_cbs_code", "value": code},
                    {"scheme": "wikidata", "value": ISO[iso]},
                ],
                "names": names("nl", name, wd.get(ISO[iso], {})),
            }
        )
        relations.append(
            {
                "from": {"scheme": "iso_3166_2", "value": iso},
                "to": {"scheme": "iso_3166_1", "value": "NL"},
                "relation": "part_of",
            }
        )
    for b in sorted(bodies, key=lambda b: body_iso[b["Key"].strip()]):
        code = b["Key"].strip()
        iso = body_iso[code]
        jurisdictions.append(
            {
                "ref": {"scheme": "iso_3166_2", "value": iso},
                "levelKey": "public_body",
                "identifiers": [
                    {"scheme": "nl_cbs_code", "value": code},
                    {"scheme": "wikidata", "value": ISO[iso]},
                ],
                "names": names("nl", b["Title"], wd.get(ISO[iso], {})),
                # "sinds 10 oktober 2010 ... openbaar lichaam van Nederland" (CBS's description).
                "validFrom": "2010-10-10",
            }
        )
        relations.append(
            {
                "from": {"scheme": "iso_3166_2", "value": iso},
                "to": {"scheme": "iso_3166_1", "value": "NL"},
                "relation": "part_of",
            }
        )
    for m in sorted(municipalities, key=lambda m: m["code"]):
        item = municipality_item.get(m["code"])
        place = {
            "ref": {"scheme": "nl_cbs_code", "value": m["code"]},
            "levelKey": "municipality",
            "names": names("nl", m["name"], wd.get(item, {}) if item else {}),
        }
        if item:
            place["identifiers"] = [{"scheme": "wikidata", "value": item}]
        # CBS's description of the region states when a municipality began, when it says so:
        # "Ontstaan per 01-01-1998", "Begindatum 02-01-2023".
        began = re.search(
            r"(?:Ontstaan per|Begindatum) (\d{2}-\d{2}-\d{4})", regions[m["code"]]["Description"] or ""
        )
        if began:
            place["validFrom"] = dutch_date(began.group(1))
        jurisdictions.append(place)
        relations.append(
            {
                "from": {"scheme": "nl_cbs_code", "value": m["code"]},
                "to": {"scheme": "iso_3166_2", "value": province_iso[m["province_code"]]},
                "relation": "part_of",
            }
        )

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(
            {"pack": "netherlands", "jurisdictions": jurisdictions, "relations": relations},
            f,
            ensure_ascii=False,
            indent=2,
        )
        f.write("\n")
    print(
        f"{len(provinces)} provinces, {len(bodies)} public bodies, {len(municipalities)} municipalities "
        f"({len(municipality_item)} with a Wikidata item)"
    )


if __name__ == "__main__":
    main()
