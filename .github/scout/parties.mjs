// How the official election site lists the elected and the candidates: shapes only, never a name.
const B = "https://www.landtagswahlen.li";
const get = async (p) => { const r = await fetch(B + p, { headers: { "user-agent": "solon-law-text (cato@orangecat.ch)" }, signal: AbortSignal.timeout(40000) }); return r.text(); };
const mask = (t) => t.replace(/>([^<]*)</g, (_, s) => ">" + s.replace(/[\p{L}-]{3,}/gu, (w) => (/^(FBP|VU|DPL|DpL|FL|Partei|Liste|Oberland|Unterland|Stimmen|Gewählt|gewählt|Stellvertreter|Abgeordnete|Vaterländische|Union|Fortschrittliche|Bürgerpartei|Freie|Demokraten|Unabhängige[n]?|Name|Vorname|Landtag|Landtagswahlen|\d+)$/.test(w) ? w : w.replace(/\p{Lu}/gu, "X").replace(/\p{Ll}/gu, "x"))) + "<");
const home = await get("/");
const ids = [...new Set([...home.matchAll(/\/neuerlandtag\/(\d+)/g)].map((m) => m[1]))];
console.log("wahlen ids", ids.join(" "));
for (const id of ids) for (const kind of ["neuerlandtag", "kandidaten"]) {
  const t = (await get(`/${kind}/${id}`)).replace(/<(script|style|head|svg)[\s\S]*?<\/\1>/g, " ");
  console.log(`wahlen ${kind} ${id}`, t.length, (t.match(/<h[1-3][^>]*>[^<]*20\d\d[^<]*/g) ?? []).slice(0, 2).join(" "), "cells", (t.match(/<tr/g) ?? []).length, [...new Set((t.match(/href="[^"]+"/g) ?? []).map((h) => h.replace(/\d+/g, "N").replace(/[^"\/]{25,}/g, "~")))].slice(-6).join(" "));
}
for (const p of [`/neuerlandtag/${ids[0]}`, `/neuerlandtag/${ids.at(-1)}`, `/kandidaten/${ids[0]}`, `/kandidaten/${ids.at(-1)}`]) {
  const t = (await get(p)).replace(/<(script|style|head|svg|nav|header|footer)[\s\S]*?<\/\1>/g, " ").replace(/\s+/g, " ");
  const i = Math.max(0, t.search(/<(table|main)/)); console.log("wahlen page", p, mask(t.slice(i)).replace(/ (class|style|src|alt|title|data-[a-z]+)="[^"]*"/g, "").slice(0, 2600));
}
