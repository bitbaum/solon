"""
Italy's places as a Solon fixture: the Republic, its 20 regions, the
supra-municipal units ISTAT lists today (provinces, metropolitan cities, free
municipal consortia, the autonomous provinces of Trento and Bolzano/Bozen, and
the four non-administrative units of Friuli-Venezia Giulia) and every comune,
each in its unit. Writes data/places/italy/administrative-units.json.

Run by hand when a source changes (stdlib only), then format the file with
Prettier like every data file:

    python3 -I scripts/places/italy-units.py [DD/MM/YYYY]
    npx prettier --write data/places/italy/administrative-units.json

The date is the day the lists are asked for (today by default); the file in
the repository was written from the lists of 02/12/2026.

Sources (read 2026-12-02):
- ISTAT, the national statistics institute, its system of territorial units
  SITUAS (https://situas.istat.it), which ISTAT's page "Codici statistici delle
  unità amministrative territoriali" (https://www.istat.it/classificazione/codici-dei-comuni-delle-province-e-delle-regioni/)
  names as the place of the list "at the current date" since June 2025. Its
  reports as JSON, at https://situas-servizi.istat.it/publish/reportspooljson
  with the day asked for:
    pfun=61  "Elenco codici statistici e denominazioni delle unità
             territoriali": every comune with its code (PRO_COM_T), its name
             (COMUNE, Italian and other language; COMUNE_IT and COMUNE_A
             apart), its cadastral code, its unit and its region;
    pfun=64  the supra-municipal units (unità territoriali sovracomunali), with
             their code, name and kind (DESC_TIPO_UTS: Provincia, Provincia
             autonoma, Città metropolitana, Libero consorzio di comuni, Unità
             non amministrativa);
    pfun=68  the regions, with their code, name and kind (Regione a Statuto
             ordinario or speciale).
  On 02/12/2026: 20 regions (5 of special statute, as Constitution Art. 116
  names them), 110 units and 7,894 comuni.
- ISTAT's permalink file "Elenco-comuni-italiani.csv"
  (https://www.istat.it/storage/codici-unita-amministrative/Elenco-comuni-italiani.csv)
  answered, but still held 7,896 comuni and Sardinia's units before the reform
  ISTAT's page describes (Regional Law 7/2021 and the Regional Government's
  resolution 36/34 of 9 July 2025: the Metropolitan City of Sassari and the
  provinces of Gallura Nord-Est Sardegna, Ogliastra, Sulcis Iglesiente and
  Medio Campidano, every Sardinian code renumbered from 1 January 2026) and
  before the comune of Castegnero Nanto (21 February 2026), so it is not used.
- ISTAT's terms (https://www.istat.it/note-legali/): "Salvo diversa
  indicazione, tutti i contenuti pubblicati su questo sito sono soggetti alla
  licenza Creative Commons – Attribuzione – versione 4.0".
- Names: a region's and a unit's as ISTAT writes them ("Valle d'Aosta/Vallée
  d'Aoste", "Bolzano/Bozen"), in Italian, the form the law gives them; a
  comune's Italian name (COMUNE_IT) and, where ISTAT gives one (COMUNE_A), its
  name in the other language, both official: German in the autonomous province
  of Bolzano/Bozen, Ladin in the province of Trento (San Giovanni di
  Fassa-Sèn Jan), Slovene in Friuli-Venezia Giulia. ISTAT names no language,
  so the script assigns it by the unit (OTHER_LANGUAGE below).
- Wikidata (CC0): the item of each region, unit and comune by its ISTAT code
  (P635), a comune's by its cadastral code (P806) where the ISTAT code finds no
  single item (Wikidata may still hold a Sardinian comune's code from before
  2026), or by both and its being a comune of Italy (P31 Q747074) where hamlets
  share them; and their labels in Solon's other languages. A region keeps the
  ISO 3166-2 code (P300) its item holds; a unit takes the one its item holds
  where that item carries the unit's code or its historical province code, so a
  unit the world pack held keeps its page. The Province of Sassari and the
  Province of South Sardinia, which the reform abolished, keep their items'
  codes IT-SS and IT-SU: the new Metropolitan City of Sassari and Province of
  Sulcis Iglesiente are other items, so they are held by their ISTAT codes.
"""
import datetime
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

SITUAS = "https://situas-servizi.istat.it/publish/reportspooljson?pfun={}&pdata={}"
SPARQL = "https://query.wikidata.org/sparql"
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "data", "places", "italy", "administrative-units.json")
LOCALES = ["en", "de", "fr", "ru", "zh", "ja", "ko"]
AGENT = "solon-places-builder/1.0 (https://github.com/bitbaum/solon)"
# The language of a comune's other official name (ISTAT's COMUNE_A), by region and unit: German in
# the autonomous province of Bolzano/Bozen, Ladin in the province of Trento (its one such name is
# San Giovanni di Fassa's "Sèn Jan"), Slovene in Friuli-Venezia Giulia (where Law 38/2001, Art. 10,
# provides for Slovene beside Italian in place names). A name in any other place stops the script.
OTHER_LANGUAGE = {("04", "021"): "de", ("04", "022"): "lld", ("06", None): "sl"}


def fetch(url, data=None, accept="*/*"):
    for attempt in range(8):
        req = urllib.request.Request(url, data=data, headers={"Accept": accept, "User-Agent": AGENT})
        try:
            with urllib.request.urlopen(req, timeout=600) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            # Wikidata's query service asks for one query a minute while it is under load.
            if e.code != 429 or attempt == 7:
                raise
            time.sleep(65)


def situas(pfun, day):
    rows = json.loads(fetch(SITUAS.format(pfun, day)))["resultset"]
    if not rows or "ERRCODE" in rows[0]:
        sys.exit(f"SITUAS report {pfun} for {day}: {rows[:1]}")
    return rows


def sparql(query):
    body = urllib.parse.urlencode({"query": query}).encode()
    data = json.loads(fetch(SPARQL, body, "application/sparql-results+json"))
    return [{k: v["value"] for k, v in b.items()} for b in data["results"]["bindings"]]


def item(uri):
    return uri.rsplit("/", 1)[1]


def unique_items(rows, key):
    found = {}
    for r in rows:
        if r.get(key):
            found.setdefault(r[key], set()).add(item(r["item"]))
    return {k: next(iter(v)) for k, v in found.items() if len(v) == 1}


def part_of(child, parent):
    return {"from": child, "to": parent, "relation": "part_of"}


def istat(value):
    return {"scheme": "it_istat_code", "value": value}


def names(own, wd):
    """The place's own names, then Wikidata's labels in the languages it has no own name in."""
    result = [{"locale": l, "name": n, "nameType": "self"} for l, n in own]
    taken = {l for l, _ in own}
    if wd.get("it") and wd["it"] != own[0][1]:
        result.append({"locale": "it", "name": wd["it"], "nameType": "common"})
    for locale in LOCALES:
        if wd.get(locale) and locale not in taken:
            result.append({"locale": locale, "name": wd[locale], "nameType": "common"})
    return result


def main():
    day = sys.argv[1] if len(sys.argv) > 1 else datetime.date.today().strftime("%d/%m/%Y")
    regions = situas(68, day)
    units = situas(64, day)
    comuni = situas(61, day)
    if len(regions) != 20:
        sys.exit(f"expected 20 regions, read {len(regions)}")
    region_by_code = {r["COD_REG"]: r for r in regions}
    unit_by_code = {u["COD_UTS"]: u for u in units}
    if len(unit_by_code) != len(units):
        sys.exit("a unit code is listed twice")
    for u in units:
        if u["COD_REG"] not in region_by_code:
            sys.exit(f"unit {u['COD_UTS']} {u['DEN_UTS']}: no region {u['COD_REG']}")
    codes = set()
    for c in comuni:
        u = unit_by_code.get(c["COD_UTS"])
        if not u or u["COD_REG"] != c["COD_REG"]:
            sys.exit(f"comune {c['PRO_COM_T']} {c['COMUNE']}: its unit {c['COD_UTS']} is not in region {c['COD_REG']}")
        if c["PRO_COM_T"] in codes:
            sys.exit(f"comune {c['PRO_COM_T']} is listed twice")
        codes.add(c["PRO_COM_T"])
        if c.get("COMUNE_A") and c["COMUNE"] not in (f"{c['COMUNE_IT']}/{c['COMUNE_A']}", f"{c['COMUNE_IT']}-{c['COMUNE_A']}"):
            sys.exit(f"comune {c['PRO_COM_T']}: {c['COMUNE']} is not its two names")
    without_comuni = set(unit_by_code) - {c["COD_UTS"] for c in comuni}
    if without_comuni:
        sys.exit(f"units with no comune: {without_comuni}")

    nation_item = unique_items(sparql('SELECT ?item ?code WHERE { ?item wdt:P297 "IT" . BIND("IT" AS ?code) }'), "code")["IT"]
    # ISO 3166-2 codes, as the world pack read them: the statement neither deprecated nor ended, the
    # item not dissolved; with the item's ISTAT codes.
    iso_rows = sparql(
        'SELECT ?item ?iso ?code WHERE { ?item p:P300 ?s . ?s ps:P300 ?iso . FILTER(STRSTARTS(?iso, "IT-")) '
        "?s wikibase:rank ?rank . FILTER(?rank != wikibase:DeprecatedRank) FILTER NOT EXISTS { ?s pq:P582 ?ended } "
        "FILTER NOT EXISTS { ?item wdt:P576 ?end } ?item wdt:P635 ?code }"
    )
    coded = sparql(
        "SELECT ?item ?code ?cadastral WHERE { { ?item wdt:P635 ?code } UNION { ?item wdt:P806 ?cadastral } "
        "FILTER NOT EXISTS { ?item wdt:P576 ?end } }"
    )
    by_code = unique_items(coded, "code")
    by_cadastral = unique_items(coded, "cadastral")
    comune_items = {
        item(r["item"]) for r in sparql("SELECT ?item WHERE { ?item wdt:P31 wd:Q747074 ; wdt:P635 [] }")
    }
    all_by_code, all_by_cadastral = {}, {}
    for r in coded:
        for key, table in (("code", all_by_code), ("cadastral", all_by_cadastral)):
            if r.get(key):
                table.setdefault(r[key], set()).add(item(r["item"]))
    label_rows = sparql(
        "SELECT ?item ?lang ?label WHERE { { ?item wdt:P635 [] } UNION { ?item wdt:P806 [] } "
        "FILTER NOT EXISTS { ?item wdt:P576 ?end } ?item rdfs:label ?label . BIND(LANG(?label) AS ?lang) "
        "FILTER(?lang IN (%s)) }" % ",".join(f'"{l}"' for l in ["it", *LOCALES])
    )
    nation_labels = sparql(
        "SELECT ?lang ?label WHERE { wd:%s rdfs:label ?label . BIND(LANG(?label) AS ?lang) FILTER(?lang IN (%s)) }"
        % (nation_item, ",".join(f'"{l}"' for l in ["it", *LOCALES]))
    )
    wd = {}
    for r in label_rows:
        wd.setdefault(item(r["item"]), {})[r["lang"]] = r["label"]
    wd[nation_item] = {r["lang"]: r["label"] for r in nation_labels}

    nation_ref = {"scheme": "iso_3166_1", "value": "IT"}
    jurisdictions = [
        {
            "ref": nation_ref,
            "levelKey": "nation",
            "identifiers": [{"scheme": "wikidata", "value": nation_item}],
            "names": names([("it", wd[nation_item]["it"])], wd[nation_item]),
        }
    ]
    relations = []

    region_ref = {}
    for code in sorted(region_by_code):
        r = region_by_code[code]
        isos = {x["iso"] for x in iso_rows if x["code"] == code and len(x["iso"]) == 5}
        q = by_code.get(code)
        if len(isos) != 1 or not q:
            sys.exit(f"region {code} {r['DEN_REG']}: ISO 3166-2 codes {isos}, item {q}")
        ref = {"scheme": "iso_3166_2", "value": isos.pop()}
        region_ref[code] = ref
        jurisdictions.append(
            {
                "ref": ref,
                "levelKey": "regione",
                "identifiers": [istat(code), {"scheme": "wikidata", "value": q}],
                "names": names([("it", r["DEN_REG"])], wd.get(q, {})),
            }
        )
        relations.append(part_of(ref, nation_ref))

    unit_ref, kept_iso = {}, []
    for code in sorted(unit_by_code):
        u = unit_by_code[code]
        isos = {
            x["iso"]
            for x in iso_rows
            if x["code"] in (code, u["COD_PROV_STORICO"]) and x["iso"] == "IT-" + u["SIGLA_AUTOMOBILISTICA"]
        }
        q = by_code.get(code) or by_code.get(u["COD_PROV_STORICO"])
        identifiers = [] if not isos else [istat(code)]
        if isos:
            ref = {"scheme": "iso_3166_2", "value": isos.pop()}
            kept_iso.append(ref["value"])
        else:
            ref = istat(code)
        if q:
            identifiers.append({"scheme": "wikidata", "value": q})
        unit_ref[code] = ref
        place = {"ref": ref, "levelKey": "supra_municipal", "names": names([("it", u["DEN_UTS"])], wd.get(q, {}) if q else {})}
        if identifiers:
            place["identifiers"] = identifiers
        jurisdictions.append(place)
        relations.append(part_of(ref, region_ref[u["COD_REG"]]))

    by_item = by_cadastral_only = by_both = conflicts = 0
    for c in sorted(comuni, key=lambda c: c["PRO_COM_T"]):
        code = c["PRO_COM_T"]
        q_code, q_cad = by_code.get(code), by_cadastral.get(c["COD_CATASTO"])
        q = q_code or q_cad
        if q_code and q_cad and q_code != q_cad:
            conflicts += 1
            q = None
        elif q and not q_code:
            by_cadastral_only += 1
        elif not q:
            # Several items share the code (a comune and its hamlets, say): the one that also holds
            # the cadastral code and, if more do, is an instance of comune of Italy (Q747074).
            both = all_by_code.get(code, set()) & all_by_cadastral.get(c["COD_CATASTO"], set())
            if len(both) > 1:
                both &= comune_items
            if len(both) == 1:
                q = next(iter(both))
                by_both += 1
        own = [("it", c["COMUNE_IT"])]
        if c.get("COMUNE_A"):
            lang = OTHER_LANGUAGE.get((c["COD_REG"], c["COD_UTS"])) or OTHER_LANGUAGE.get((c["COD_REG"], None))
            if not lang:
                sys.exit(f"comune {code} {c['COMUNE']}: no language known for {c['COMUNE_A']}")
            own.append((lang, c["COMUNE_A"]))
        place = {
            "ref": istat(code),
            "levelKey": "comune",
            "identifiers": [{"scheme": "it_cadastral_code", "value": c["COD_CATASTO"]}],
            "names": names(own, wd.get(q, {}) if q else {}),
        }
        if q:
            by_item += 1
            place["identifiers"].append({"scheme": "wikidata", "value": q})
        jurisdictions.append(place)
        relations.append(part_of(istat(code), unit_ref[c["COD_UTS"]]))

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"pack": "italy", "jurisdictions": jurisdictions, "relations": relations}, f, ensure_ascii=False, indent=2)
        f.write("\n")
    special = sum(1 for r in regions if r["TIPO_REG"] == "2")
    kinds = {}
    for u in units:
        kinds[u["DESC_TIPO_UTS"]] = kinds.get(u["DESC_TIPO_UTS"], 0) + 1
    print(f"{len(regions)} regions ({special} of special statute), {len(units)} units {kinds}, {len(comuni)} comuni")
    print(f"units by ISO 3166-2 code: {len(kept_iso)}; by ISTAT code: {sorted(set(unit_by_code) - {c for c in unit_by_code if unit_ref[c]['scheme'] == 'iso_3166_2'})}")
    print(f"comuni with a Wikidata item: {by_item} ({by_cadastral_only} by cadastral code, {by_both} by both codes); conflicting items left out: {conflicts}")


if __name__ == "__main__":
    main()
