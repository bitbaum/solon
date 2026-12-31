// Prints how the vote files are laid out, with every word that is not on the list blanked to its shape.
import { getDocumentProxy } from "unpdf";
const B = "https://www.landtag.li/protokolle/abstimmungsergebnisse/Abstimmungsergebnisse_";
const KEEP = /^(ja|nein|enthaltung(en)?|enthalten|abwesend|anwesend|nicht|total|stimmen|stimme|abstimmung(en|sergebnisse?|snummer)?|abst\.?|nr\.?|resultat|ergebnis|traktandum|trakt\.?|lesung|schlussabstimmung|schluss|gesetz(es|e)?|abänderung|art\.?|abs\.?|art(ikel)?|finanzbeschluss|eintreten|antrag|vu|fbp|fl|dpl|du|dfl|unabhängig|fraktion|partei|datum|zeit|uhr|sitzung|landtag(es|s)?|name|abgeordnete[rn]?|zustimmung|mehrheit|angenommen|abgelehnt|präsident|quorum|bua|vom|von|der|die|das|des|zu|zum|zur|über|und|betreffend|dringlich|dringlicherklärung|motion|postulat|interpellation|initiative|staatsvertrag|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)$/i;
const mask = (s) => s.replace(/[\p{L}.]+/gu, (w) => (KEEP.test(w) ? w : w.replace(/\p{Lu}/gu, "X").replace(/\p{Ll}/gu, "x")));
for (const day of ["20100316", "20130904", "20161201", "20190605", "20220504", "20260612"]) {
  const r = await fetch(`${B}${day}.pdf`, { headers: { "user-agent": "solon-law-text (cato@orangecat.ch)" } });
  const bytes = new Uint8Array(await r.arrayBuffer());
  console.log(`\n##### ${day} ${r.status} ${r.headers.get("content-type")} ${bytes.length}`);
  if (!r.ok) continue;
  const doc = await getDocumentProxy(bytes);
  console.log("pages", doc.numPages);
  for (let p = 1; p <= Math.min(2, doc.numPages); p++) {
    const { items } = await (await doc.getPage(p)).getTextContent();
    const rows = new Map();
    for (const i of items) if (i.str?.trim()) { const y = Math.round(i.transform[5]); rows.set(y, [...(rows.get(y) ?? []), [Math.round(i.transform[4]), i.str]]); }
    console.log(`--- page ${p}, ${items.length} pieces`);
    for (const [y, cells] of [...rows].sort((a, b) => b[0] - a[0])) console.log(y, cells.sort((a, b) => a[0] - b[0]).map(([x, s]) => `${x}:${mask(s)}`).join(" | "));
  }
  await new Promise((d) => setTimeout(d, 1500));
}
