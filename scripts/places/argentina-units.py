"""
Argentina's places as a Solon fixture: the Republic, its 23 provinces and the
Autonomous City of Buenos Aires, the provinces' departments (partidos in Buenos
Aires), the City's 15 comunas, and the provinces' local governments.
Writes data/places/argentina/administrative-units.json.

Run by hand when a source changes (stdlib only), then format the file with
Prettier like every data file:

    python3 -I scripts/places/argentina-units.py
    npx prettier --write data/places/argentina/administrative-units.json

Sources (read 2026-12-01):
- The Georef API of the Argentine government's data portal
  (https://apis.datos.gob.ar/georef/api, Servicio de Normalización de Datos
  Geográficos), whose units are the Instituto Geográfico Nacional's (every row
  says "fuente": "IGN"; datosgobar.github.io/georef-ar-api/etl-data/ names IGN's
  "Unidades Territoriales" as the source of /provincias, /departamentos and
  /municipios). Its terms (datosgobar.github.io/georef-ar-api/terms/): "se
  disponibilizan bajo la licencia Creative Commons Attribution 4.0".
  - /provincias: 24 rows, each with its two-digit code and its ISO 3166-2 code
    ("iso_id"); "02" is the Ciudad Autónoma de Buenos Aires (categoría "Ciudad
    Autónoma"), a level of its own.
  - /departamentos: 529 rows with five-digit codes, of which the City's 15 are
    its comunas (codes from INDEC's Resolución 55/2019, as
    datosgobar.github.io/georef-ar-api/communes/ lists them).
  - /municipios: 2,082 local governments (municipio, comuna, comisión, junta…)
    with six-digit codes, each in a province but in no department: IGN does
    not nest them, so neither does Solon. Where a province has exactly as many
    local governments as departments (the City, Buenos Aires, La Rioja,
    Mendoza, San Juan), IGN lists them under the departments' names, but for
    the capital, so the department's page stands for both and no second page
    is made. IGN lists no local government for Santa Cruz or Santiago del
    Estero: their departments are their only places below the province.
- Tierra del Fuego, Antártida e Islas del Atlántico Sur keeps its name and its
  three departments of the main island (Río Grande, Tolhuin, Ushuaia). The two
  departments IGN also lists, "Antártida Argentina" (94028) and "Islas del
  Atlántico Sur" (94021), cover the Antarctic sector Argentina claims and the
  Falkland Islands, South Georgia and the South Sandwich Islands; Solon keeps
  Antarctica and those islands as places of their own in the world list
  (src/lib/config/world.ts), so no Argentine place is made for them.
- Wikidata (CC0): the item of each province and of the City by its ISO 3166-2
  code (P300), and of the country by its ISO 3166-1 code (P297), and their
  labels in Solon's other languages. Wikidata has no property for these
  departments' or local governments' codes, so they carry their Spanish names only.
"""
import csv
import io
import json
import os
import sys
import urllib.parse
import urllib.request

GEOREF = "https://apis.datos.gob.ar/georef/api"
SPARQL = "https://query.wikidata.org/sparql"
OUT = os.path.join(
    os.path.dirname(__file__), "..", "..", "data", "places", "argentina", "administrative-units.json"
)
LOCALES = ["en", "de", "fr", "it", "ru", "zh", "ja", "ko"]
AGENT = "solon-places-builder/1.0 (https://github.com/bitbaum/solon)"
CITY = "02"
# Antártida Argentina and Islas del Atlántico Sur: see the docstring.
LEFT_OUT = {"94028", "94021"}


def fetch(url, accept="application/json"):
    req = urllib.request.Request(url, headers={"Accept": accept, "User-Agent": AGENT})
    with urllib.request.urlopen(req, timeout=300) as r:
        return r.read()


def georef(resource, key):
    data = json.loads(fetch(f"{GEOREF}/{resource}?max=5000&campos=completo"))
    if data["cantidad"] != data["total"]:
        sys.exit(f"{resource}: read {data['cantidad']} of {data['total']}")
    return data[key]


def sparql(query):
    url = SPARQL + "?" + urllib.parse.urlencode({"query": query})
    return list(csv.DictReader(io.StringIO(fetch(url, "text/csv").decode("utf-8"))))


def item(uri):
    return uri.rsplit("/", 1)[1]


def unique_items(rows, key):
    found = {}
    for r in rows:
        found.setdefault(r[key], set()).add(item(r["item"]))
    return {k: next(iter(v)) for k, v in found.items() if len(v) == 1}


def labels(items, langs):
    values = " ".join(f"wd:{q}" for q in items)
    rows = sparql(
        "SELECT ?item ?lang ?label WHERE { VALUES ?item { %s } ?item rdfs:label ?label . "
        "BIND(LANG(?label) AS ?lang) FILTER(?lang IN (%s)) }" % (values, ",".join(f'"{l}"' for l in langs))
    )
    out = {}
    for r in rows:
        out.setdefault(item(r["item"]), {})[r["lang"]] = r["label"]
    return out


def names(self_name, wd):
    result = [{"locale": "es", "name": self_name, "nameType": "self"}]
    for locale in LOCALES:
        if wd.get(locale):
            result.append({"locale": locale, "name": wd[locale], "nameType": "common"})
    return result


def part_of(child, parent):
    return {"from": child, "to": parent, "relation": "part_of"}


def code(value):
    return {"scheme": "ar_georef_code", "value": value}


def main():
    provinces = georef("provincias", "provincias")
    departments = georef("departamentos", "departamentos")
    locals_ = georef("municipios", "municipios")
    if len(provinces) != 24:
        sys.exit(f"expected 24 provinces and the City, read {len(provinces)}")

    nation_item = unique_items(
        sparql('SELECT ?item ?code WHERE { ?item wdt:P297 "AR" . BIND("AR" AS ?code) }'), "code"
    )["AR"]
    iso_items = unique_items(
        sparql('SELECT ?item ?code WHERE { ?item wdt:P300 ?code . FILTER(STRSTARTS(?code, "AR-")) }'), "code"
    )
    province_item = {}
    for p in provinces:
        if p["iso_id"] not in iso_items:
            sys.exit(f"{p['iso_id']}: no single Wikidata item")
        province_item[p["id"]] = iso_items[p["iso_id"]]
    wd = labels([nation_item, *province_item.values()], LOCALES + ["es"])

    nation_ref = {"scheme": "iso_3166_1", "value": "AR"}
    jurisdictions = [
        {
            "ref": nation_ref,
            "levelKey": "nation",
            "identifiers": [{"scheme": "wikidata", "value": nation_item}],
            "names": names(wd[nation_item]["es"], wd[nation_item]),
        }
    ]
    relations = []
    province_ref = {}
    for p in sorted(provinces, key=lambda p: p["id"]):
        ref = {"scheme": "iso_3166_2", "value": p["iso_id"]}
        province_ref[p["id"]] = ref
        jurisdictions.append(
            {
                "ref": ref,
                "levelKey": "autonomous_city" if p["id"] == CITY else "province",
                "identifiers": [code(p["id"]), {"scheme": "wikidata", "value": province_item[p["id"]]}],
                "names": names(p["nombre"], wd.get(province_item[p["id"]], {})),
            }
        )
        relations.append(part_of(ref, nation_ref))

    count = {}
    for d in sorted(departments, key=lambda d: d["id"]):
        if d["id"] in LEFT_OUT:
            continue
        pid = d["provincia"]["id"]
        if d["id"][:2] != pid:
            sys.exit(f"department {d['id']}: not in province {pid}")
        level = "comuna" if pid == CITY else "department"
        jurisdictions.append({"ref": code(d["id"]), "levelKey": level, "names": names(d["nombre"], {})})
        relations.append(part_of(code(d["id"]), province_ref[pid]))
        count[level] = count.get(level, 0) + 1

    by_province = {}
    for d in departments:
        by_province.setdefault(d["provincia"]["id"], [0, 0])[0] += 1
    for m in locals_:
        by_province.setdefault(m["provincia"]["id"], [0, 0])[1] += 1
    same = {p for p, (deps, locs) in by_province.items() if deps == locs}
    for m in sorted(locals_, key=lambda m: m["id"]):
        pid = m["provincia"]["id"]
        if m["id"][:2] != pid:
            sys.exit(f"local government {m['id']}: not in province {pid}")
        if pid in same:
            continue
        jurisdictions.append({"ref": code(m["id"]), "levelKey": "local_government", "names": names(m["nombre"], {})})
        relations.append(part_of(code(m["id"]), province_ref[pid]))
        count["local_government"] = count.get("local_government", 0) + 1

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(
            {"pack": "argentina", "jurisdictions": jurisdictions, "relations": relations},
            f,
            ensure_ascii=False,
            indent=2,
        )
        f.write("\n")
    print(
        f"{len(provinces) - 1} provinces and the City, {count['department']} departments, "
        f"{count['comuna']} comunas, {count['local_government']} local governments "
        f"(provinces whose local governments are their departments: {', '.join(sorted(same))})"
    )


if __name__ == "__main__":
    main()
