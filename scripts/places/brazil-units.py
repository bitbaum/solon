"""
Brazil's places as a Solon fixture: the Federative Republic, its 26 states and
the Federal District, its municipalities, and the state district of Fernando de
Noronha. Writes data/places/brazil/administrative-units.json.

Run by hand when IBGE's list changes (stdlib only), then format the file with
Prettier like every data file:

    python3 -I scripts/places/brazil-units.py
    npx prettier --write data/places/brazil/administrative-units.json

Sources (read 2026-12-01):
- IBGE, the localities API (https://servicodados.ibge.gov.br/api/v1/localidades):
  /estados lists the 27 federative units (id, sigla, nome), /municipios the
  5,571 municipal-level entries with their seven-digit codes; the first two
  digits are the state's code. A municipality's state is read from its
  "microrregiao" or, where that is empty (Boa Esperança do Norte, 5101837), its
  "regiao-imediata", and must agree with the code.
  Two of the entries are not municipalities, and the script says why:
  - Brasília (5300108): the Federal District "vedada sua divisão em Municípios"
    (Constitution of 1988, Art. 32, planalto.gov.br). It is the Federal
    District's own entry, so no place of its own is made.
  - Fernando de Noronha (2605459): the Constitution's transitional provisions
    (ADCT Art. 15) reincorporated the former federal territory into Pernambuco,
    and Pernambuco's Constitution, Art. 75 (as amended by EC No. 68 of
    18 December 2025, legis.alepe.pe.gov.br), says the State's territory is
    divided into municipalities "e é também formado pelo Distrito Estadual de
    Fernando de Noronha": a state district, a level of its own under Pernambuco.
  www.ibge.gov.br and the API's own documentation (servicodados.ibge.gov.br/api/docs)
  answered 403 to Solon's reader, so IBGE's terms of use were not read; see
  `LicenseRef-br-official-facts` in src/lib/config/places/licences.ts.
- Wikidata (CC0): the item of each municipality by its IBGE code (P1585, items
  with no end date P576), of each state by its ISO 3166-2 code (P300) and of the
  country by its ISO 3166-1 code (P297); their labels in Solon's other languages.
  A state's ISO 3166-2 code is "BR-" and its sigla, checked against P300.
"""
import csv
import io
import json
import os
import sys
import urllib.parse
import urllib.request

IBGE = "https://servicodados.ibge.gov.br/api/v1/localidades"
SPARQL = "https://query.wikidata.org/sparql"
OUT = os.path.join(
    os.path.dirname(__file__), "..", "..", "data", "places", "brazil", "administrative-units.json"
)
LOCALES = ["en", "de", "fr", "it", "ru", "zh", "ja", "ko"]
AGENT = "solon-places-builder/1.0 (https://github.com/bitbaum/solon)"
FEDERAL_DISTRICT = "DF"
BRASILIA = "5300108"
STATE_DISTRICTS = {"2605459"}  # Fernando de Noronha


def fetch(url, accept="application/json"):
    req = urllib.request.Request(url, headers={"Accept": accept, "User-Agent": AGENT})
    with urllib.request.urlopen(req, timeout=300) as r:
        return r.read()


def sparql(query):
    url = SPARQL + "?" + urllib.parse.urlencode({"query": query})
    return list(csv.DictReader(io.StringIO(fetch(url, "text/csv").decode("utf-8"))))


def item(uri):
    return uri.rsplit("/", 1)[1]


def labels(items, langs):
    out = {}
    items = list(items)
    for i in range(0, len(items), 200):
        values = " ".join(f"wd:{q}" for q in items[i : i + 200])
        rows = sparql(
            "SELECT ?item ?lang ?label WHERE { VALUES ?item { %s } ?item rdfs:label ?label . "
            "BIND(LANG(?label) AS ?lang) FILTER(?lang IN (%s)) }"
            % (values, ",".join(f'"{l}"' for l in langs))
        )
        for r in rows:
            out.setdefault(item(r["item"]), {})[r["lang"]] = r["label"]
    return out


def names(self_name, wd):
    result = [{"locale": "pt", "name": self_name, "nameType": "self"}]
    for locale in LOCALES:
        if wd.get(locale):
            result.append({"locale": locale, "name": wd[locale], "nameType": "common"})
    return result


def unique_items(rows, key):
    found = {}
    for r in rows:
        found.setdefault(r[key], set()).add(item(r["item"]))
    return {k: next(iter(v)) for k, v in found.items() if len(v) == 1}


def uf_of(m):
    for path in (("microrregiao", "mesorregiao", "UF"), ("regiao-imediata", "regiao-intermediaria", "UF")):
        node = m
        for k in path:
            node = (node or {}).get(k)
        if node:
            return node
    return None


def part_of(child, parent):
    return {"from": child, "to": parent, "relation": "part_of"}


def main():
    states = json.loads(fetch(f"{IBGE}/estados"))
    municipios = json.loads(fetch(f"{IBGE}/municipios"))
    if len(states) != 27:
        sys.exit(f"expected 27 federative units, read {len(states)}")
    state_by_id = {str(s["id"]): s for s in states}

    rows = []
    for m in municipios:
        code = str(m["id"])
        uf = uf_of(m)
        if not uf or str(uf["id"]) != code[:2]:
            sys.exit(f"{code} {m['nome']}: state {uf} does not match the code")
        rows.append({"code": code, "name": m["nome"], "state": code[:2]})

    nation = unique_items(sparql('SELECT ?item ?code WHERE { ?item wdt:P297 "BR" . BIND("BR" AS ?code) }'), "code")
    iso_items = unique_items(
        sparql('SELECT ?item ?code WHERE { ?item wdt:P300 ?code . FILTER(STRSTARTS(?code, "BR-")) }'), "code"
    )
    municipality_items = unique_items(
        sparql("SELECT ?item ?code WHERE { ?item wdt:P1585 ?code . FILTER NOT EXISTS { ?item wdt:P576 ?end } }"),
        "code",
    )
    nation_item = nation["BR"]
    state_item = {}
    for s in states:
        iso = "BR-" + s["sigla"]
        if iso not in iso_items:
            sys.exit(f"{iso}: no single Wikidata item")
        state_item[str(s["id"])] = iso_items[iso]
    wanted = {nation_item, *state_item.values()}
    wanted |= {municipality_items[r["code"]] for r in rows if r["code"] in municipality_items}
    wd = labels(wanted, LOCALES + ["pt"])

    nation_ref = {"scheme": "iso_3166_1", "value": "BR"}
    jurisdictions = [
        {
            "ref": nation_ref,
            "levelKey": "nation",
            "identifiers": [{"scheme": "wikidata", "value": nation_item}],
            "names": names(wd[nation_item]["pt"], wd[nation_item]),
        }
    ]
    relations = []
    state_ref = {}
    for s in sorted(states, key=lambda s: s["sigla"]):
        sid = str(s["id"])
        ref = {"scheme": "iso_3166_2", "value": "BR-" + s["sigla"]}
        state_ref[sid] = ref
        jurisdictions.append(
            {
                "ref": ref,
                "levelKey": "federal_district" if s["sigla"] == FEDERAL_DISTRICT else "state",
                "identifiers": [
                    {"scheme": "br_ibge_code", "value": sid},
                    {"scheme": "wikidata", "value": state_item[sid]},
                ],
                "names": names(s["nome"], wd.get(state_item[sid], {})),
            }
        )
        relations.append(part_of(ref, nation_ref))

    municipalities = districts = 0
    for r in sorted(rows, key=lambda r: r["code"]):
        if r["code"] == BRASILIA:
            if state_by_id[r["state"]]["sigla"] != FEDERAL_DISTRICT:
                sys.exit("Brasília is not in the Federal District")
            continue
        ref = {"scheme": "br_ibge_code", "value": r["code"]}
        wd_item = municipality_items.get(r["code"])
        place = {
            "ref": ref,
            "levelKey": "state_district" if r["code"] in STATE_DISTRICTS else "municipality",
            "names": names(r["name"], wd.get(wd_item, {}) if wd_item else {}),
        }
        if wd_item:
            place["identifiers"] = [{"scheme": "wikidata", "value": wd_item}]
        jurisdictions.append(place)
        relations.append(part_of(ref, state_ref[r["state"]]))
        if r["code"] in STATE_DISTRICTS:
            districts += 1
        else:
            municipalities += 1

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"pack": "brazil", "jurisdictions": jurisdictions, "relations": relations}, f, ensure_ascii=False, indent=2)
        f.write("\n")
    with_item = sum(1 for r in rows if r["code"] in municipality_items and r["code"] != BRASILIA)
    print(
        f"{len(states) - 1} states and the Federal District, {municipalities} municipalities, "
        f"{districts} state district ({with_item} with a Wikidata item)"
    )


if __name__ == "__main__":
    main()
