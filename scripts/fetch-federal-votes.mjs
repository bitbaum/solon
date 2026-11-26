#!/usr/bin/env node
/**
 * Writes the federal popular votes from the FSO's open data, one file per vote
 * day (ogd-static.voteinfo-app.ch, sd-t-17-02):
 *   data/places/switzerland/federal-votes.csv   each commune's yes share and turnout
 *   src/lib/config/places/federal-votes.json    each proposal's titles and national result
 * Then `pnpm run places:import-files` loads the CSV.
 *
 *   node scripts/fetch-federal-votes.mjs [first year, default 2015]
 */
import { writeFileSync } from "node:fs";

const BASE = "https://ogd-static.voteinfo-app.ch/v1/ogd/sd-t-17-02-";
const CSV = "data/places/switzerland/federal-votes.csv";
const JSON_OUT = "src/lib/config/places/federal-votes.json";
const first = Number(process.argv[2] ?? 2015);
const round = (v) => Math.round(v * 100) / 100;

// Vote days are Sundays; the office publishes a file for each.
const days = [];
const end = new Date();
end.setUTCDate(end.getUTCDate() + 60); // a vote day already announced has a file too
for (let d = new Date(Date.UTC(first, 0, 1)); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
  if (d.getUTCDay() === 0) days.push(d.toISOString().slice(0, 10).replaceAll("-", ""));
}

const files = [];
for (let i = 0; i < days.length; i += 16) {
  const batch = await Promise.all(
    days.slice(i, i + 16).map(async (day) => {
      const res = await fetch(`${BASE}${day}-eidgAbstimmung.json`);
      return res.ok ? res.json() : null;
    }),
  );
  files.push(...batch.filter(Boolean));
}

const rows = [];
const meta = [];
for (const file of files) {
  const t = file.abstimmtag;
  const date = `${t.slice(0, 4)}-${t.slice(4, 6)}-${t.slice(6)}`;
  for (const v of file.schweiz.vorlagen) {
    const r = v.resultat;
    const counted = v.vorlageBeendet && r.gebietAusgezaehlt;
    const titles = Object.fromEntries(v.vorlagenTitel.map((x) => [x.langKey, x.text.trim()]));
    const m = {
      id: String(v.vorlagenId),
      date,
      kind: v.vorlagenArtId,
      title: Object.fromEntries(
        ["en", "de", "fr", "it", "rm"].filter((k) => titles[k]).map((k) => [k, titles[k]]),
      ),
      doubleMajority: v.doppeltesMehr,
      counted,
      provisional: v.provisorisch,
    };
    if (counted) {
      Object.assign(m, {
        accepted: v.vorlageAngenommen,
        yesPercent: round(r.jaStimmenInProzent),
        turnoutPercent: round(r.stimmbeteiligungInProzent),
      });
      const s = v.staende;
      if (v.doppeltesMehr && s) {
        m.cantons = {
          yes: s.jaStaendeGanz + s.jaStaendeHalb / 2,
          no: s.neinStaendeGanz + s.neinStaendeHalb / 2,
        };
      }
      for (const k of v.kantone) {
        for (const g of k.gemeinden) {
          const code = Number(g.geoLevelnummer);
          // 9000 and above: votes cast abroad, counted by canton, not a commune.
          if (code >= 9000 || g.resultat.jaStimmenInProzent == null) continue;
          rows.push([
            code,
            date,
            m.id,
            round(g.resultat.jaStimmenInProzent),
            round(g.resultat.stimmbeteiligungInProzent),
          ]);
        }
      }
    }
    meta.push(m);
  }
}
rows.sort((a, b) => a[1].localeCompare(b[1]) || Number(a[2]) - Number(b[2]) || a[0] - b[0]);
meta.sort((a, b) => b.date.localeCompare(a.date) || Number(b.id) - Number(a.id));
writeFileSync(
  CSV,
  ["commune,date,vote,yes_percent,turnout_percent", ...rows.map((r) => r.join(","))].join("\n") +
    "\n",
);
writeFileSync(JSON_OUT, JSON.stringify(meta, null, 2) + "\n");
console.log(`${meta.length} proposals on ${files.length} days, ${rows.length} commune results`);
