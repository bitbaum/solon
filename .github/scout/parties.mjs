// Which open source says a member's party? Prints counts and page shapes, never a name.
const UA = { "user-agent": "solon-law-text (cato@orangecat.ch)" };
const get = async (u, h = {}) => { try { const r = await fetch(u, { headers: { ...UA, ...h }, signal: AbortSignal.timeout(40000) }); return [r.status, await r.text()]; } catch (e) { return [0, String(e.cause ?? e)]; } };
const words = (t) => t.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const party = (t) => Object.entries(Object.groupBy(t.match(/\b(VU|FBP|FL|DpL|DPL|DU|Vaterländische Union|Fortschrittliche Bürgerpartei|Freie Liste|Demokraten)\b/g) ?? [], (x) => x)).map(([k, v]) => `${k}:${v.length}`).join(" ");
for (const u of ["https://www.landtagswahlen.li/", "https://www.landtagswahlen.li/resultat", ...[2009, 2013, 2017, 2021, 2025].map((y) => `https://www.landtagswahlen.li/${y}`)]) {
  const [s, t] = await get(u); console.log("wahlen", u, s, t.length, party(words(t)), [...new Set((t.match(/href="[^"#]+"/g) ?? []).filter((h) => !/css|js|png|ico/.test(h)))].slice(0, 30).join(" "));
}
const [, list] = await get("https://www.landtag.li/personsofrole/17");
const id = list.match(/\/person\/\d+/)?.[0]; const [ps, p] = await get("https://www.landtag.li" + id);
console.log("person page", ps, party(words(p)), [...new Set(words(p).match(/\b(Partei|Fraktion|Mitglied|Landtag seit|Wahlkreis|seit \d{4})\b/g) ?? [])]);
const q = `SELECT ?posLabel (COUNT(DISTINCT ?p) AS ?people) (COUNT(DISTINCT ?q) AS ?withParty) (COUNT(DISTINCT ?r) AS ?withTerm) (COUNT(DISTINCT ?g) AS ?withGroup) WHERE {
 ?pos (wdt:P1001|wdt:P17|wdt:P361) ?x. VALUES ?x { wd:Q347 wd:Q700352 }. ?p p:P39 ?s. ?s ps:P39 ?pos. OPTIONAL { ?p wdt:P102 ?a. BIND(?p AS ?q) } OPTIONAL { ?s pq:P2937|pq:P580 ?b. BIND(?p AS ?r) } OPTIONAL { ?s pq:P4100 ?c. BIND(?p AS ?g) }
 SERVICE wikibase:label { bd:serviceParam wikibase:language "en,de". } } GROUP BY ?posLabel ORDER BY DESC(?people) LIMIT 8`;
const [ws, w] = await get("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(q));
console.log("wikidata", ws, ws === 200 ? JSON.stringify(JSON.parse(w).results.bindings.map((b) => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value])))) : w.slice(0, 200));
for (const lang of ["de", "en"]) for (const t of lang === "de" ? [2009, 2013, 2017, 2021, 2025].map((y) => `Liste der Mitglieder des Liechtensteinischen Landtags (${y})`) : [2009, 2013, 2017, 2021, 2025].map((y) => `List of members of the Landtag of Liechtenstein (${y}–${y + 4})`)) {
  const [s, x] = await get(`https://${lang}.wikipedia.org/w/index.php?action=raw&title=` + encodeURIComponent(t)); console.log("wikipedia", lang, t, s, x.length, party(x));
}
for (const u of ["https://clerk.house.gov/evs/2025/roll190.xml", "https://www.senate.gov/legislative/LIS/roll_call_lists/vote_menu_119_1.xml"]) {
  const [s, x] = await get(u); console.log("US", u, s, x.length, (x.match(/<vote-metadata>[\s\S]*?<\/vote-metadata>/)?.[0] ?? x).replace(/\s+/g, " ").slice(0, 1700));
}
