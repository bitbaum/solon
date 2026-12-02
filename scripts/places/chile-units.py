"""
Chile's places as a Solon fixture: the Republic, its 16 regions, their
provinces and their communes, by their Códigos Únicos Territoriales (CUT).
Writes data/places/chile/administrative-units.json.

Run by hand when a source changes (stdlib only; it downloads about 110 MB of
shapefiles to read their attribute tables), then format the file with Prettier
like every data file:

    python3 -I scripts/places/chile-units.py
    npx prettier --write data/places/chile/administrative-units.json

Sources (read 2026-12-01):
- The Library of the National Congress of Chile (Biblioteca del Congreso
  Nacional, BCN), its "Mapas vectoriales" (https://www.bcn.cl/siit/mapas_vectoriales):
  the attribute tables (.dbf) of its "División comunal", "División provincial"
  and "Division regional" shapefiles, which give every commune its code
  ("cod_comuna"), name, province and region, every province its code
  ("cod_prov") and every region its code ("codregion"). The codes are the CUT,
  which BCN stores as numbers; the CUT writes them with two digits for a region,
  three for a province and five for a commune (05, 051, 05101), as Wikidata's
  CUT code property (P6929) holds them. Each layer also holds a "Zona sin
  demarcar" (code 0), the stretch of the Southern Patagonian Ice Field whose
  boundary is not demarcated; it is no unit and is left out. BCN's terms on that
  page: "Las personas o instituciones pueden usar libremente esta información,
  señalando como fuente a la Biblioteca del Congreso Nacional de Chile."
- Names: a region's as BCN's page "Regiones" (https://www.bcn.cl/siit/nuestropais/regiones)
  writes it, matched to the layer's name; a province's and a commune's as BCN's
  page for its region (https://www.bcn.cl/siit/nuestropais/region<code>) writes
  it where that spelling and the layer's differ only in accents, hyphens or
  spaces, the one with more accented letters kept ("Chiloé", not "Chiloe");
  otherwise the layer's.
- The commune of Antártica (12202), which holds the Antarctic sector Chile
  claims, is not in BCN's layer; Solon keeps Antarctica as a place of its own in
  the world list (src/lib/config/world.ts), so it is not added. Its province,
  Antártica Chilena, holds the commune of Cabo de Hornos.
- Tried first: SUBDERE (www.subdere.gov.cl, its CUT list, and its DPA 2020 map
  service on www.geoportal.cl) answered 418 and 404; apis.digital.gob.cl/dpa
  answered 502; INE's map portal links layers on ArcGIS Online whose owners
  could not be told apart from copies.
- Wikidata (CC0): the item of each region and commune by its CUT code (P6929),
  a region's ISO 3166-2 code (P300) by that item, the country's item by its ISO
  3166-1 code (P297), and their labels in Solon's other languages.
"""
import csv
import difflib
import html
import io
import json
import os
import re
import struct
import sys
import unicodedata
import urllib.parse
import urllib.request
import zipfile

BCN = "https://www.bcn.cl/obtienearchivo?id=repositorio/10221"
LAYERS = {
    "commune": f"{BCN}/10396/5/comunas_final.zip",
    "province": f"{BCN}/10397/4/Provincias_Final.zip",
    "region": f"{BCN}/10398/2/Regiones.zip",
}
REGIONS_PAGE = "https://www.bcn.cl/siit/nuestropais/regiones"
REGION_PAGE = "https://www.bcn.cl/siit/nuestropais/region{}"
SPARQL = "https://query.wikidata.org/sparql"
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "data", "places", "chile", "administrative-units.json")
LOCALES = ["en", "de", "fr", "it", "ru", "zh", "ja", "ko"]
AGENT = "solon-places-builder/1.0 (https://github.com/bitbaum/solon)"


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


def page_text(url):
    t = fetch(url, "text/html").decode("utf-8", "replace")
    t = re.sub(r"(?s)<script.*?</script>|<style.*?</style>", " ", t)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", t)))


def plain(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if not unicodedata.combining(c)).lower()


def loose(name):
    """A pattern that matches the name whatever its accents, hyphens and spaces."""
    parts = []
    for c in plain(name):
        if c.isalnum():
            parts.append("".join(f"[{re.escape(c)}{re.escape(c.upper())}]"))
        elif c in " -":
            parts.append(r"[\s-]*")
        else:
            parts.append(re.escape(c))
    return "".join(parts)


def spelled(name, text, before=""):
    """The page's spelling of a name, where it differs from the layer's only in accents."""
    found = set()
    for m in re.finditer(r"(?<!\w)" + before + "(" + loose(name) + r")(?!\w)", plain(text)):
        found.add(text[m.start(1) : m.end(1)])
    if len(found) != 1:
        return name
    other = next(iter(found))
    accents = lambda s: sum(1 for c in s if ord(c) > 127)
    return other if accents(other) > accents(name) else name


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
    out, items = {}, list(items)
    for i in range(0, len(items), 200):
        values = " ".join(f"wd:{q}" for q in items[i : i + 200])
        for r in sparql(
            "SELECT ?item ?lang ?label WHERE { VALUES ?item { %s } ?item rdfs:label ?label . "
            "BIND(LANG(?label) AS ?lang) FILTER(?lang IN (%s)) }" % (values, ",".join(f'"{l}"' for l in langs))
        ):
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


def cut(value):
    return {"scheme": "cl_cut", "value": value}


def main():
    layer = {k: dbf_rows(fetch(url)) for k, url in LAYERS.items()}
    regions = {int(r["codregion"]): r["Region"] for r in layer["region"] if int(r["codregion"])}
    provinces = {
        int(r["cod_prov"]): (r["Provincia"], int(r["codregion"])) for r in layer["province"] if int(r["cod_prov"])
    }
    communes = {
        int(r["cod_comuna"]): (r["Comuna"], int(r["codregion"])) for r in layer["commune"] if int(r["cod_comuna"])
    }
    for c, (name, reg) in communes.items():
        if c // 100 not in provinces or provinces[c // 100][1] != reg:
            sys.exit(f"commune {c} {name}: its province {c // 100} is not in region {reg}")
    for p, (name, reg) in provinces.items():
        if reg not in regions or p // 10 != reg:
            sys.exit(f"province {p} {name}: not in region {reg}")
    if len(regions) != 16:
        sys.exit(f"expected 16 regions, read {len(regions)}")

    # Region names: the page "Regiones", one to one with the layer.
    text = page_text(REGIONS_PAGE)
    start = text.index("Escuchar Región") + len("Escuchar ")
    listed = [n.strip() for n in re.split(r" (?=Región )", text[start : text.index(" 0 and", start)])]
    if len(listed) != 16:
        sys.exit(f"expected 16 regions on {REGIONS_PAGE}, read {listed}")
    region_name = {}
    for code, name in regions.items():
        best = max(listed, key=lambda n: difflib.SequenceMatcher(None, plain(n), plain(name)).ratio())
        if difflib.SequenceMatcher(None, plain(best), plain(name)).ratio() < 0.6:
            sys.exit(f"region {code} {name}: not on the page")
        region_name[code] = best
    if len(set(region_name.values())) != 16:
        sys.exit(f"regions do not match the page one to one: {region_name}")

    province_name, commune_name = {}, {}
    for reg in regions:
        text = page_text(REGION_PAGE.format(reg))
        for p, (name, r) in provinces.items():
            if r == reg:
                province_name[p] = spelled(name, text, r"provincia (?:de |del )?")
        for c, (name, r) in communes.items():
            if r == reg:
                commune_name[c] = spelled(name, text)

    nation_item = unique_items(sparql('SELECT ?item ?code WHERE { ?item wdt:P297 "CL" . BIND("CL" AS ?code) }'), "code")[
        "CL"
    ]
    by_cut = unique_items(
        sparql("SELECT ?item ?code WHERE { ?item wdt:P6929 ?code . FILTER NOT EXISTS { ?item wdt:P576 ?end } }"), "code"
    )
    iso_of = {
        item(r["item"]): r["iso"]
        for r in sparql('SELECT ?item ?iso WHERE { ?item wdt:P300 ?iso . FILTER(STRSTARTS(?iso, "CL-")) }')
    }
    region_iso = {}
    for code in regions:
        q = by_cut.get(f"{code:02d}")
        if not q or q not in iso_of:
            sys.exit(f"region {code}: no ISO 3166-2 code by Wikidata")
        region_iso[code] = iso_of[q]
    wd = labels({nation_item, *by_cut.values()}, LOCALES + ["es"])

    nation_ref = {"scheme": "iso_3166_1", "value": "CL"}
    jurisdictions = [
        {
            "ref": nation_ref,
            "levelKey": "nation",
            "identifiers": [{"scheme": "wikidata", "value": nation_item}],
            "names": names(wd[nation_item]["es"], wd[nation_item]),
        }
    ]
    relations = []
    for code in sorted(regions):
        ref = {"scheme": "iso_3166_2", "value": region_iso[code]}
        q = by_cut[f"{code:02d}"]
        jurisdictions.append(
            {
                "ref": ref,
                "levelKey": "administrative_region",
                "identifiers": [cut(f"{code:02d}"), {"scheme": "wikidata", "value": q}],
                "names": names(region_name[code], wd.get(q, {})),
            }
        )
        relations.append(part_of(ref, nation_ref))
    for kind, table, digits, parent in (
        ("province", province_name, 3, lambda p: {"scheme": "iso_3166_2", "value": region_iso[p // 10]}),
        ("commune", commune_name, 5, lambda c: cut(f"{c // 100:03d}")),
    ):
        for code in sorted(table):
            value = f"{code:0{digits}d}"
            q = by_cut.get(value)
            place = {"ref": cut(value), "levelKey": kind, "names": names(table[code], wd.get(q, {}) if q else {})}
            if q:
                place["identifiers"] = [{"scheme": "wikidata", "value": q}]
            jurisdictions.append(place)
            relations.append(part_of(cut(value), parent(code)))

    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"pack": "chile", "jurisdictions": jurisdictions, "relations": relations}, f, ensure_ascii=False, indent=2)
        f.write("\n")
    respelled = [(communes[c][0], commune_name[c]) for c in communes if communes[c][0] != commune_name[c]]
    respelled += [(provinces[p][0], province_name[p]) for p in provinces if provinces[p][0] != province_name[p]]
    print(f"{len(regions)} regions, {len(provinces)} provinces, {len(communes)} communes")
    print("regions:", {regions[c]: region_name[c] for c in regions if regions[c] != region_name[c]})
    print("respelled from the region pages:", respelled)


if __name__ == "__main__":
    main()
