"""
Austria's places as a Solon fixture: the Republic, its nine Länder, their
political districts (politische Bezirke), the statutory cities
(Statutarstädte), the municipalities (Gemeinden) and Vienna's 23 districts
(Gemeindebezirke), by Statistik Austria's codes.
Writes data/places/austria/administrative-units.json.

Run by hand when a source changes (stdlib only; it downloads about 35 MB of
shapefiles to read their attribute tables), then format the file with Prettier
like every data file:

    python3 -I scripts/places/austria-units.py
    npx prettier --write data/places/austria/administrative-units.json

Sources (read 2026-12-02):
- Statistik Austria's open data (data.statistik.gv.at): "Gliederung Österreichs
  in Gemeinden" (OGDEXT_GEM_1) and "Gliederung Österreichs in Politische
  Bezirke" (OGDEXT_POLBEZ_1), each layer as of 2026-01-01, whose metadata pages
  state "Lizenz Creative Commons Namensnennung 4.0 International" and the
  attribution "Datenquelle: Statistik Austria - data.statistik.gv.at". The
  attribute tables (.dbf) give every Gemeinde its Gemeindekennziffer and name
  ("g_id", "g_name"; 2,114 rows: 2,091 Gemeinden and Vienna's 23 districts, by
  their Gemeindecodes 90101 to 92301) and every district its code and name (117
  rows: 93 districts and statutory cities outside Vienna, Vienna (900), and
  Vienna's 23 districts, 901 to 923).
- Statistik Austria's lists linked from its page "Regionale Gliederungen"
  (www.statistik.at/services/tools/services/regionales/regionale-gliederungen,
  which counts "Anzahl der Gemeinden 2 092, Anzahl der Bezirke 94"):
  polbezirke.csv ("Politische Bezirke, Gebietsstand 2026"), for each district's
  Land and the Länder's names; gemliste_knz.csv ("Gemeindeliste sortiert nach
  Gemeindekennziffer, Gebietsstand 2026"), for each Gemeinde's status, "SR"
  marking a Statutarstadt. Both are checked against the open-data layers code by
  code and name by name, and the script stops if they differ. Statistik
  Austria's imprint allows reuse "Unter Angabe der Quelle STATISTIK AUSTRIA".
- A Statutarstadt is a Gemeinde that is also its own district (B-VG Art. 116
  para. 3): Statistik Austria lists it twice, as district (701 Innsbruck-Stadt)
  and as Gemeinde (70101 Innsbruck). Solon holds it once, as a statutory city
  in its Land, under its Gemeinde's name, with both codes. Vienna is a Land, a
  district (900) and a Gemeinde (90001) at once: the Land carries both codes and
  its 23 districts sit in it.
- Names: a Land's, a Gemeinde's and a statutory city's as Statistik Austria
  writes them. A district's as polbezirke.csv writes it, with a space before a
  parenthesis ("Krems(Land)" reads "Krems (Land)"). A Vienna district's without
  the "Wien  1.," before it ("Wien  1.,Innere Stadt" reads "Innere Stadt").
- Croatian and Hungarian names: the Volksgruppengesetz, Anlage 1 (RIS,
  consolidated, Gesetzesnummer 10000602), lists the Burgenland Gemeinden whose
  whole territory carries a Croatian or Hungarian topographic name ("Gemeinden
  Hornstein ... Vorištan"; "Gemeinde Kaisersdorf ... Kalištrof"; "Gemeinde
  Oberpullendorf ... Felsőpulya"). Those are added as official names in "hr" or
  "hu". Where Anlage 1 names only parts of a Gemeinde (Ortsteile, Ortschaften:
  all of Carinthia's Slovene names), the Gemeinde gets none, since Solon holds
  no places below a Gemeinde outside Vienna.
- Wikidata (CC0): a Land's item by its ISO 3166-2 code (P300), a Gemeinde's,
  a statutory city's and a Vienna district's by the Austrian municipality key
  (P964), the country's by its ISO 3166-1 code (P297), and their labels in
  Solon's other languages. Wikidata has no property for a district's code, so a
  district's item is the one every Gemeinde in it that names a district names
  as the district it is located in (P131, an item that is an instance of
  district of Austria, Q871419), if at least half of them name one (Ramsau am
  Dachstein names the Politische Expositur Gröbming instead); where they do not
  agree, the district gets no item.
- Tried first: the data.gv.at catalogue API answered 404.
"""
import csv
import html
import io
import json
import os
import re
import struct
import sys
import urllib.parse
import urllib.request
import zipfile
from collections import Counter

WFS = (
    "https://www.statistik.gv.at/gs-open/GEODATA/ows?service=WFS&version=1.0.0&request=GetFeature"
    "&typeName=GEODATA:STATISTIK_AUSTRIA_{}_20260101&outputFormat=SHAPE-ZIP&format_options=CHARSET:UTF-8"
)
LISTS = "https://www.statistik.at/verzeichnis/reglisten/{}"
VGG = "https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10000602"
SPARQL = "https://query.wikidata.org/sparql"
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "data", "places", "austria", "administrative-units.json")
LOCALES = ["en", "fr", "it", "ru", "zh", "ja", "ko"]
AGENT = "solon-places-builder/1.0 (https://github.com/bitbaum/solon)"
VIENNA = "9"


def fetch(url, accept="*/*"):
    req = urllib.request.Request(url, headers={"Accept": accept, "User-Agent": AGENT})
    with urllib.request.urlopen(req, timeout=600) as r:
        return r.read()


def dbf_rows(zip_bytes):
    """The records of the one .dbf in a zipped shapefile, as dicts of stripped strings."""
    with zipfile.ZipFile(io.BytesIO(zip_bytes)) as z:
        name = next(n for n in z.namelist() if n.lower().endswith(".dbf"))
        b = z.read(name)
    count, header, size = struct.unpack("<IHH", b[4:12])
    fields, p = [], 32
    while b[p] != 0x0D:
        fields.append((b[p : p + 11].split(b"\0")[0].decode(), b[p + 16]))
        p += 32
    rows = []
    for i in range(count):
        rec = b[header + i * size : header + (i + 1) * size]
        if rec[:1] == b"*":
            continue
        o, row = 1, {}
        for field, length in fields:
            row[field] = rec[o : o + length].decode("utf-8").strip()
            o += length
        rows.append(row)
    return rows


def csv_rows(name, header):
    """A Statistik Austria list: title lines, the header, the rows, a closing "Quelle" line."""
    lines = list(csv.reader(io.StringIO(fetch(LISTS.format(name)).decode("utf-8")), delimiter=";"))
    at = next(i for i, l in enumerate(lines) if l and l[0] == header)
    return [l for l in lines[at + 1 :] if l and l[0] and not l[0].startswith("Quelle")]


def page_text(url):
    t = fetch(url, "text/html").decode("utf-8", "replace")
    t = re.sub(r"(?s)<script.*?</script>|<style.*?</style>", " ", t)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t)))


def sparql(query):
    data = urllib.parse.urlencode({"query": query}).encode()
    req = urllib.request.Request(
        SPARQL, data=data, headers={"Accept": "text/csv", "User-Agent": AGENT}
    )
    with urllib.request.urlopen(req, timeout=600) as r:
        return list(csv.DictReader(io.StringIO(r.read().decode("utf-8"))))


def item(uri):
    return uri.rsplit("/", 1)[1]


def unique_items(rows, key):
    found = {}
    for r in rows:
        found.setdefault(r[key], set()).add(item(r["item"]))
    return {k: next(iter(v)) for k, v in found.items() if len(v) == 1}


def labels(items, langs):
    out, items = {}, list(items)
    for i in range(0, len(items), 300):
        values = " ".join(f"wd:{q}" for q in items[i : i + 300])
        for r in sparql(
            "SELECT ?item ?lang ?label WHERE { VALUES ?item { %s } ?item rdfs:label ?label . "
            "BIND(LANG(?label) AS ?lang) FILTER(?lang IN (%s)) }" % (values, ",".join(f'"{l}"' for l in langs))
        ):
            out.setdefault(item(r["item"]), {})[r["lang"]] = r["label"]
    return out


def croatian_and_hungarian(burgenland):
    """Gemeinden Anlage 1 of the Volksgruppengesetz names whole: {Gemeindekennziffer: (locale, name)}.

    Anlage 1 lists, per district, either "Gemeinden" (each whole Gemeinde with its other name) or
    a "Gemeinde" followed by its "Ortsteile" (parts of it, which Solon does not hold); a Gemeinde
    named directly before its other name, with no Ortsteile, is whole too. `burgenland` maps
    each Burgenland Gemeinde's German name to its code, which is how a name is told apart from
    the other-language name before it.
    """
    text = page_text(VGG)
    start = text.index("Anlage 1 (Verfassungsbestimmung)")
    part = text[start : text.index("Anlage 2 (Verfassungsbestimmung)", start)]
    part = part[: part.index("II. Kärnten")]
    part = re.sub(r"\s*\.{3,}[\s.]*", " => ", part).replace("ß", "ss")
    stops = [r" \d+\. Ziffer", r" [a-z]\) Litera", r" [A-Z]\. Deutsche", r" Ortsteil"]
    stops += [" " + re.escape(n) + " =>" for n in burgenland]
    stop = re.compile("|".join(stops))
    found = {}
    for language, locale in (("kroatische", "hr"), ("ungarische", "hu")):
        at = part.index(f"Deutsche und {language} Sprache")
        end = part.find("Deutsche und", at + 10)
        section = part[at : end if end > 0 else None]
        for german in sorted(burgenland, key=len, reverse=True):
            for m in re.finditer(r"(?<= )" + re.escape(german) + " => ", section):
                heads = [(section.rfind(h, 0, m.start()), h) for h in ("Gemeinden ", "Ortsteile ", "Ortsteil ", "Gemeinde ")]
                where, head = max(heads)
                whole = head == "Gemeinden " or (head == "Gemeinde " and where + len(head) == m.start())
                if not whole:
                    continue
                rest = " " + section[m.end() :]
                cut = stop.search(rest)
                other = rest[: cut.start() if cut else None].strip()
                code = burgenland[german]
                if code in found and found[code] != (locale, other):
                    sys.exit(f"{german}: two other names, {found[code]} and {other}")
                found[code] = (locale, other)
    return found


def names(self_name, wd, other=None):
    result = [{"locale": "de", "name": self_name, "nameType": "self"}]
    if other:
        result.append({"locale": other[0], "name": other[1], "nameType": "official_other"})
    for locale in LOCALES:
        if wd.get(locale):
            result.append({"locale": locale, "name": wd[locale], "nameType": "common"})
    return result


# Whose a shared label is: a Land's before a town's, a town's before its district's (Wikidata
# often labels a district by its seat's name: "Линц" for both Linz and Linz-Land).
RANK = {"nation": 0, "land": 1, "statutory_city": 2, "city_district": 2, "municipality": 3, "district": 4}


def drop_borrowed_labels(jurisdictions):
    """Leave out a Wikidata label that names two places of different German names.

    Some labels are another place's (Ebbs labelled in Japanese as Tyrol, the district of Krems
    in Chinese as Korneuburg's). A label also held by a place at a higher level is that place's
    and is left out below it; one held by two places at the same level is left out of both.
    """
    holders = {}
    for j in jurisdictions:
        own = next(n["name"] for n in j["names"] if n["nameType"] == "self")
        for n in j["names"]:
            if n["nameType"] == "common":
                holders.setdefault((n["locale"], n["name"]), []).append((RANK[j["levelKey"]], own, j))
    dropped = []
    for (locale, label), held in holders.items():
        if len({own for _, own, _ in held}) < 2:
            continue
        top = min(rank for rank, _, _ in held)
        keep = [h for h in held if h[0] == top]
        for rank, own, j in held:
            if rank == top and len({o for _, o, _ in keep}) == 1:
                continue
            j["names"] = [n for n in j["names"] if not (n["locale"] == locale and n["name"] == label)]
            dropped.append(f"{own} ({locale}: {label})")
    return sorted(dropped)


def part_of(child, parent):
    return {"from": child, "to": parent, "relation": "part_of"}


def gkz(value):
    return {"scheme": "at_gkz", "value": value}


def district_code(value):
    return {"scheme": "at_district_code", "value": value}


def main():
    gem = {r["g_id"]: r["g_name"] for r in dbf_rows(fetch(WFS.format("GEM")))}
    bez = {r["g_id"]: r["g_name"] for r in dbf_rows(fetch(WFS.format("POLBEZ")))}

    listed_districts = csv_rows("polbezirke.csv", "Bundeslandkennziffer")
    lands = {r[0]: r[1] for r in listed_districts}
    district_land = {r[4]: r[0] for r in listed_districts}
    district_listed = {r[4]: r[3] for r in listed_districts}
    listed_gem = csv_rows("gemliste_knz.csv", "Gemeindekennziffer")
    status = {r[2]: r[3] for r in listed_gem}
    gem_listed = {r[2]: r[1] for r in listed_gem}

    if len(lands) != 9 or sorted(lands) != [str(i) for i in range(1, 10)]:
        sys.exit(f"expected nine Länder, read {lands}")
    if set(district_listed) != set(bez) or any(district_listed[c] != bez[c] for c in bez):
        sys.exit("polbezirke.csv and the open-data district layer differ")
    if set(gem_listed) != set(gem):
        sys.exit(f"gemliste_knz.csv and the open-data Gemeinde layer differ: {set(gem_listed) ^ set(gem)}")
    for c, name in gem.items():
        if c[0] != VIENNA and gem_listed[c] != name:
            sys.exit(f"Gemeinde {c}: {name} in the layer, {gem_listed[c]} in the list")

    statutory = sorted(c for c, s in status.items() if s == "SR" and c[0] != VIENNA)
    statutory_district = {c: c[:3] for c in statutory}
    for c in statutory:
        if [g for g in gem if g[:3] == c[:3]] != [c]:
            sys.exit(f"statutory city {c}: its district {c[:3]} holds other Gemeinden")
    vienna_districts = sorted(c for c in gem if c[0] == VIENNA)
    districts = sorted(c for c in bez if c[0] != VIENNA and c not in statutory_district.values())
    municipalities = sorted(c for c in gem if c[0] != VIENNA and c not in statutory)
    for c in municipalities:
        if c[:3] not in districts:
            sys.exit(f"Gemeinde {c} {gem[c]}: its district {c[:3]} is not listed")
    for c in vienna_districts:
        if bez.get(c[:3]) is None or not re.match(r"Wien +\d+\.,", bez[c[:3]]):
            sys.exit(f"Vienna district {c}: no district {c[:3]} for it")
    if len(municipalities) + len(statutory) + 1 != 2092 or len(districts) + len(statutory) + 1 != 94:
        sys.exit(
            f"expected 2,092 Gemeinden and 94 districts as Statistik Austria counts them, read "
            f"{len(municipalities)} + {len(statutory)} + Vienna and {len(districts)} + {len(statutory)} + Vienna"
        )

    # The law writes "ss" where Statistik Austria writes "ß" (Drassburg, Draßburg).
    burgenland = {gem[c].replace("ß", "ss"): c for c in municipalities + statutory if c[0] == "1"}
    if len(burgenland) != len([c for c in gem if c[0] == "1"]):
        sys.exit("two Burgenland Gemeinden share a name")
    other_of = croatian_and_hungarian(burgenland)

    # Wikidata.
    nation_item = unique_items(sparql('SELECT ?item ?code WHERE { ?item wdt:P297 "AT" . BIND("AT" AS ?code) }'), "code")["AT"]
    land_item = unique_items(
        sparql('SELECT ?item ?code WHERE { ?item wdt:P300 ?code . FILTER(STRSTARTS(?code, "AT-")) }'), "code"
    )
    by_gkz = unique_items(
        sparql("SELECT ?item ?code WHERE { ?item wdt:P964 ?code . FILTER NOT EXISTS { ?item wdt:P576 ?end } }"),
        "code",
    )
    located = {}
    for r in sparql(
        "SELECT ?code ?district WHERE { ?item wdt:P964 ?code ; wdt:P131 ?district . "
        "?district wdt:P31 wd:Q871419 . FILTER NOT EXISTS { ?item wdt:P576 ?end } }"
    ):
        located.setdefault(r["code"], set()).add(item(r["district"]))
    district_item, disagree = {}, []
    for d in districts:
        inside = [c for c in municipalities if c[:3] == d]
        seen = [located[c] for c in inside if c in located]
        candidates = Counter(q for s in seen for q in s)
        unanimous = [q for q, n in candidates.items() if n == len(seen)]
        if len(unanimous) == 1 and 2 * len(seen) >= len(inside):
            district_item[d] = unanimous[0]
        else:
            disagree.append(d)
    if len(set(district_item.values())) != len(district_item):
        sys.exit("two districts would share a Wikidata item")
    for c in statutory + vienna_districts + municipalities:
        if c in by_gkz and by_gkz[c] in district_item.values():
            sys.exit(f"Gemeinde {c} and a district share a Wikidata item")

    for code in lands:
        if f"AT-{code}" not in land_item:
            sys.exit(f"Land {code}: no item by ISO 3166-2 on Wikidata")
    wd = labels(
        {nation_item, *land_item.values(), *by_gkz.values(), *district_item.values()}, LOCALES + ["de"]
    )

    def wikidata(q):
        return [{"scheme": "wikidata", "value": q}] if q else []

    nation_ref = {"scheme": "iso_3166_1", "value": "AT"}
    jurisdictions = [
        {
            "ref": nation_ref,
            "levelKey": "nation",
            "identifiers": wikidata(nation_item),
            "names": names(wd[nation_item]["de"], wd[nation_item]),
        }
    ]
    relations = []
    land_ref = {c: {"scheme": "iso_3166_2", "value": f"AT-{c}"} for c in lands}
    for code in sorted(lands):
        q = land_item[f"AT-{code}"]
        identifiers = wikidata(q)
        if code == VIENNA:
            identifiers = [gkz("90001"), district_code("900")] + identifiers
        jurisdictions.append(
            {"ref": land_ref[code], "levelKey": "land", "identifiers": identifiers, "names": names(lands[code], wd.get(q, {}))}
        )
        relations.append(part_of(land_ref[code], nation_ref))
    for d in districts:
        q = district_item.get(d)
        name = re.sub(r"(?<=\S)\(", " (", bez[d])
        place = {"ref": district_code(d), "levelKey": "district", "names": names(name, wd.get(q, {}))}
        if q:
            place["identifiers"] = wikidata(q)
        jurisdictions.append(place)
        relations.append(part_of(district_code(d), land_ref[district_land[d]]))
    for c in statutory:
        q = by_gkz.get(c)
        jurisdictions.append(
            {
                "ref": gkz(c),
                "levelKey": "statutory_city",
                "identifiers": [district_code(statutory_district[c])] + wikidata(q),
                "names": names(gem[c], wd.get(q, {}), other_of.get(c)),
            }
        )
        relations.append(part_of(gkz(c), land_ref[district_land[c[:3]]]))
    for c in vienna_districts:
        q = by_gkz.get(c)
        name = re.sub(r"^Wien +\d+\.,", "", bez[c[:3]]).strip()
        jurisdictions.append(
            {
                "ref": gkz(c),
                "levelKey": "city_district",
                "identifiers": [district_code(c[:3])] + wikidata(q),
                "names": names(name, wd.get(q, {})),
            }
        )
        relations.append(part_of(gkz(c), land_ref[VIENNA]))
    for c in municipalities:
        q = by_gkz.get(c)
        place = {"ref": gkz(c), "levelKey": "municipality", "names": names(gem[c], wd.get(q, {}), other_of.get(c))}
        if q:
            place["identifiers"] = wikidata(q)
        jurisdictions.append(place)
        relations.append(part_of(gkz(c), district_code(c[:3])))

    dropped = drop_borrowed_labels(jurisdictions)

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"pack": "austria", "jurisdictions": jurisdictions, "relations": relations}, f, ensure_ascii=False, indent=2)
        f.write("\n")
    no_item = [c for c in statutory + vienna_districts + municipalities if c not in by_gkz]
    print(
        f"9 Länder, {len(districts)} districts, {len(statutory)} statutory cities, "
        f"{len(municipalities)} Gemeinden, {len(vienna_districts)} Vienna districts"
    )
    print("Croatian and Hungarian names:", {gem[c]: v for c, v in other_of.items()})
    print("Wikidata labels left out:", dropped)
    print("districts with no Wikidata item:", [bez[d] for d in disagree])
    print("Gemeinden with no Wikidata item:", [gem[c] for c in no_item])


if __name__ == "__main__":
    main()
